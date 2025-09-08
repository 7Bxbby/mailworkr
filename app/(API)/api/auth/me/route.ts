import { connectToDB } from "@/lib/db";
import { generateToken, verifyToken } from "@/lib/jwt";
import User from "@/lib/models/User";
import { isValidEmail } from "@/lib/utils";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";

export async function GET() {
    try {

        const cookieStore = await cookies();

        const tokenValue = cookieStore.get("token_DO_NOT_SHARE")?.value

        if (!tokenValue)
            return Response.json({ error: "Route not found!" }, { status: 404 })

        const token = verifyToken(tokenValue);

        if (token == null)
            return Response.json({ error: "Route not found!" }, { status: 404 })

        await connectToDB();

        const validUser = await User.findOne({ _id: token.userId })
        if (!validUser)
            return Response.json({ error: "Invalid request" }, { status: 401 })

        return Response.json({ success: true, user: { id: validUser._id, email: validUser.email, fullName: validUser.fullName }, isAdmin: validUser.isAdmin }, { status: 200 })

    } catch (error) {
        console.log(error)
        Response.json({ error: "Internal server error" }, { status: 500 })
    }

}

export async function PATCH(request: Request) {
    try {
        const { fullName, email, old, newPassword, newPasswordConfirm } = await request.json();

        const cookieStore = await cookies();

        const tokenValue = cookieStore.get("token_DO_NOT_SHARE")?.value

        if (!tokenValue)
            return Response.json({ error: "Route not found!" }, { status: 404 })

        const token = verifyToken(tokenValue);

        if (token == null)
            return Response.json({ error: "Route not found!" }, { status: 404 })

        await connectToDB();

        const validUser = await User.findOne({ _id: token.userId })
        if (!validUser)
            return Response.json({ error: "Invalid request" }, { status: 401 })


        const updatedData: any = {}

        if (old && newPassword && newPasswordConfirm) {
            if ((newPassword === newPasswordConfirm) && (await bcrypt.compare(old, validUser.password))) {
                if (newPassword.length <= 32 && newPassword.length >= 8){
                    const salt = await bcrypt.genSalt(10)
                    const hashedPassword = await bcrypt.hash(newPassword, salt)
                    updatedData.password = hashedPassword;
                }
                else
                    return Response.json({ error: "Invalid request" }, { status: 400 })
            } else
                return Response.json({ error: "Invalid request" }, { status: 400 })
        }


        if (fullName != validUser.fullName && (fullName.length >= 5 && fullName.length <= 40))
            updatedData.fullName = fullName

        if((await User.findOne({email: email})))
            return Response.json({error: "Email already in use."}, {status: 400})

        if (email != validUser.email && isValidEmail(email))
            updatedData.email = email;


        await User.updateOne({ _id: token.userId }, updatedData)

        const newToken = generateToken({ userId: validUser._id, email: email, "fullname": fullName })

        cookieStore.set("token_DO_NOT_SHARE", newToken.token, {httpOnly: true, expires: newToken.expiresAt, sameSite: "lax"})
        cookieStore.set("expiresAt", newToken.expiresAt.toUTCString(), {httpOnly: true, expires: newToken.expiresAt, sameSite: "lax"})

        return Response.json({success: true}, {status: 200})

    } catch (error) {
        console.log(error)
        Response.json({ error: "Internal server error" }, { status: 500 })
    }
}