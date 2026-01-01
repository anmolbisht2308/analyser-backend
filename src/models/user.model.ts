import mongoose, { Schema, Document, Model } from 'mongoose';
import validator from 'validator';
import bcrypt from 'bcryptjs';

export interface IUser extends Document {
    id: string; // Mongoose virtual
    username: string;
    email: string;
    password?: string;
    role: string;
    isEmailVerified: boolean;
    otp?: string;
    otpExpires?: Date;
    isPasswordMethod: () => boolean;
    isPasswordMatch(password: string): Promise<boolean>;
}

export interface UserModel extends Model<IUser> {
    isEmailTaken(email: string, excludeUserId?: string): Promise<boolean>;
}

// User Schema
const userSchema = new Schema<IUser>(
    {
        username: {
            type: String,
            required: true,
            trim: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true,
            validate(value: string) {
                if (!validator.isEmail(value)) {
                    throw new Error('Invalid email');
                }
            },
        },
        password: {
            type: String,
            required: true,
            trim: true,
            minlength: 8,
            private: true,
        },
        role: {
            type: String,
            enum: ['user', 'admin'],
            default: 'user',
        },
        isEmailVerified: {
            type: Boolean,
            default: false,
        },
        otp: {
            type: String,
            private: true,
        },
        otpExpires: {
            type: Date,
            private: true,
        },
    },
    {
        timestamps: true,
    }
);

// Check if email is taken
userSchema.statics.isEmailTaken = async function (email: string, excludeUserId: string): Promise<boolean> {
    const user = await this.findOne({ email, _id: { $ne: excludeUserId } });
    return !!user;
};

// Check if password matches
userSchema.methods.isPasswordMatch = async function (password: string): Promise<boolean> {
    const user = this as any;
    return bcrypt.compare(password, user.password);
};

// Pre-save hook to hash password
userSchema.pre('save', async function () {
    const user = this as any;
    if (user.isModified('password')) {
        user.password = await bcrypt.hash(user.password, 8);
    }
});

const User = mongoose.model<IUser, UserModel>('User', userSchema);
export default User;
