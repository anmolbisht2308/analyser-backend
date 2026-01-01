import User, { IUser } from '../models/user.model';
import httpStatus from 'http-status';
import { ApiError } from '../utils/ApiError';

const createUser = async (userBody: any): Promise<IUser> => {
    if (await User.isEmailTaken(userBody.email)) {
        throw new ApiError(httpStatus.BAD_REQUEST, 'Email already taken');
    }
    const user = await User.create(userBody);
    return user;
};

const getUserByEmail = async (email: string): Promise<IUser | null> => {
    return User.findOne({ email });
};

const getUserById = async (id: string): Promise<IUser | null> => {
    return User.findById(id);
};

const updateUserById = async (userId: string, updateBody: any): Promise<IUser | null> => {
    const user = await getUserById(userId);
    if (!user) {
        throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
    }
    if (updateBody.email && (await User.isEmailTaken(updateBody.email, userId))) {
        throw new ApiError(httpStatus.BAD_REQUEST, 'Email already taken');
    }
    Object.assign(user, updateBody);
    await user.save();
    return user;
};

export default {
    createUser,
    getUserByEmail,
    getUserById,
    updateUserById,
};
