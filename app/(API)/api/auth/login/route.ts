import { connectToDB } from "@/lib/db";
import { generateToken } from "@/lib/jwt";
import User from "@/lib/models/User";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";


const emailRegex = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;

function isValidEmail(email: string): boolean {
    return emailRegex.test(email);
}

export async function POST(request: Request) {
    try {
        const cookieStore = await cookies();
        const { email, password } = await request.json();

        if (!email || !password) {
            return Response.json({ "error": "Invalid request" }, { status: 400 })
        }

        if (!isValidEmail(email)) {
            return Response.json({ "error": "Invalid email address" }, { status: 400 })
        }

        if (password.lenght < 8 || password.length > 32) {
            return Response.json({ "error": "Password needs to be longer than 8 chars but shorter than 32!" }, { status: 400 })
        }

        await connectToDB();

        const checkUser = await User.findOne({ email })

        if (!checkUser) {
            return Response.json({ "error": "Invalid credentials" }, { status: 401 })
        }

        const isPasswordValid = await bcrypt.compare(password, checkUser.password);

        if (!isPasswordValid) {
            return Response.json({ "error": "Invalid credentials" }, { status: 401 })
        }

        const token = generateToken({ userId: checkUser._id, email: email, "fullname": checkUser.fullname })

        cookieStore.set("token_DO_NOT_SHARE", token.token, {httpOnly: true, expires: token.expiresAt, sameSite: "lax"})
        cookieStore.set("expiresAt", token.expiresAt.toUTCString(), {httpOnly: true, expires: token.expiresAt, sameSite: "lax"})
        
        return Response.json({ success: true, user: {id: checkUser._id, email: checkUser.email, fullName: checkUser.fullName}, isAdmin: checkUser.isAdmin }, { status: 200 })
    } catch (error) {
        console.log(error)
        return Response.json({ error: "Internal server error" }, { status: 500 });
    }
}