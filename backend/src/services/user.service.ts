import { Prisma } from '@prisma/client';
import {
    randomBytes,
    scrypt as scryptCallback,
    timingSafeEqual,
} from 'node:crypto';
import { promisify } from 'node:util';
import { AppError } from '../errors/app-error.js';
import { prisma } from '../lib/prisma.js';
import type { UserRole } from '@prisma/client';

const scrypt = promisify(scryptCallback);

const publicUserSelect = {
    id: true,
    firstName: true,
    lastName: true,
    email: true,
    role: true,
    createdAt: true,
    updatedAt: true,
} satisfies Prisma.UserSelect;

const userCredentialsSelect = {
    ...publicUserSelect,
    passwordHash: true,
} satisfies Prisma.UserSelect;

export type UserFilters = {
    name?: string;
    email?: string;
    role?: UserRole;
}

export type CreateUserInput = {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    role?: UserRole;
}

export type UpdateUserInput = {
    firstName?: string;
    lastName?: string;
    email?: string;
    password?: string;
    role?: UserRole;
}

export async function listUsers(filters: UserFilters = {}) {
    const where: Prisma.UserWhereInput = {};

    if (filters.name) {
        where.OR = [
            { firstName: { contains: filters.name, mode: 'insensitive' } },
            { lastName: { contains: filters.name, mode: 'insensitive' } }
        ];
    }

    if (filters.email) {
        where.email = { contains: filters.email, mode: 'insensitive' };
    }

    if (filters.role) {
        where.role = filters.role;
    }

    return prisma.user.findMany({
        where,
        select: publicUserSelect,
        orderBy: { createdAt: 'desc' },
    });
}

export async function getUserById(id: string) {
    const user = await prisma.user.findUnique({
        where: { id },
        select: publicUserSelect,
    });

    if (!user) {
        throw new AppError('User not found', 404);
    }

    return user;
}

export async function getUserByEmail(email: string) {
    return prisma.user.findUnique({
        where: { email: email.trim().toLowerCase() },
        select: publicUserSelect,
    });
}

export async function createUser(input: CreateUserInput) {
    const firstName = input.firstName.trim();
    const lastName = input.lastName.trim();
    const email = input.email.trim().toLowerCase();

    if (!firstName || !lastName || !email || !input.password) {
        throw new AppError(
            'First name, last name, email, and password are required.',
            400,
        );
    }
    if (!isValidEmail(email)) {
        throw new AppError('Enter a valid email address.', 400);
    }
    if (input.password.length < 8) {
        throw new AppError('Password must be at least 8 characters long.', 400);
    }

    const passwordHash = await hashPassword(input.password);

    try {
        return await prisma.user.create({
            data: {
                firstName,
                lastName,
                email,
                passwordHash,
                role: input.role,
            },
            select: publicUserSelect,
        });
    } catch (error) {
        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === 'P2002'
        ) {
            throw new AppError('A user with this email already exists.', 409);
        }

        throw error;
    }
}

export async function updateUser(id: string, input: UpdateUserInput) {
    const data: Prisma.UserUpdateInput = {};

    if (input.firstName !== undefined) {
        const firstName = input.firstName.trim();
        if (!firstName) {
            throw new AppError('First name cannot be empty.', 400);
        }
        data.firstName = firstName;
    }

    if (input.lastName !== undefined) {
        const lastName = input.lastName.trim();
        if (!lastName) {
            throw new AppError('Last name cannot be empty.', 400);
        }
        data.lastName = lastName;
    }

    if (input.email !== undefined) {
        const email = input.email.trim().toLowerCase();
        if (!email) {
            throw new AppError('Email cannot be empty.', 400);
        }
        if (!isValidEmail(email)) {
            throw new AppError('Enter a valid email address.', 400);
        }
        data.email = email;
    }

    if (input.password !== undefined) {
        if (!input.password) {
            throw new AppError('Password cannot be empty.', 400);
        }
        if (input.password.length < 8) {
            throw new AppError('Password must be at least 8 characters long.', 400);
        }
        data.passwordHash = await hashPassword(input.password);
    }

    if (input.role !== undefined) {
        data.role = input.role;
    }

    if (Object.keys(data).length === 0) {
        throw new AppError('At least one user field must be provided.', 400);
    }

    try {
        return await prisma.user.update({
            where: { id },
            data,
            select: publicUserSelect,
        });
    } catch (error) {
        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === 'P2025'
        ) {
            throw new AppError('User not found.', 404);
        }

        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === 'P2002'
        ) {
            throw new AppError('A user with this email already exists.', 409);
        }

        throw error;
    }
}

export async function deleteUser(id: string) {
    try {
        return await prisma.user.delete({
            where: { id },
            select: publicUserSelect,
        });
    } catch (error) {
        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === 'P2025'
        ) {
            throw new AppError('User not found.', 404);
        }

        throw error;
    }
}

export async function verifyUserPassword(email: string, password: string) {
    const user = await prisma.user.findUnique({
        where: { email: email.trim().toLowerCase() },
        select: userCredentialsSelect,
    });

    if (!user || !(await verifyPassword(password, user.passwordHash))) {
        return null;
    }

    const { passwordHash: _, ...publicUser } = user;
    return publicUser;
}

function isValidEmail(email: string) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function hashPassword(password: string) {
    const salt = randomBytes(16);
    const derivedKey = (await scrypt(password, salt, 64)) as Buffer;
    return `${salt.toString('hex')}:${derivedKey.toString('hex')}`;
}

async function verifyPassword(password: string, storedHash: string) {
    const [saltHex, keyHex] = storedHash.split(':');

    if (
        !saltHex ||
        !keyHex ||
        saltHex.length !== 32 ||
        keyHex.length !== 128 ||
        !/^[0-9a-f]+$/i.test(saltHex) ||
        !/^[0-9a-f]+$/i.test(keyHex)
    ) {
        return false;
    }

    const salt = Buffer.from(saltHex, 'hex');
    const expectedKey = Buffer.from(keyHex, 'hex');
    const actualKey = (await scrypt(password, salt, expectedKey.length)) as Buffer;

    return timingSafeEqual(actualKey, expectedKey);
}
