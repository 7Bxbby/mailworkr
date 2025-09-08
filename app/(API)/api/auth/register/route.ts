import { connectToDB } from "@/lib/db";
import { generateToken } from "@/lib/jwt";
import InviteCode from "@/lib/models/Invite";
import User from "@/lib/models/User";
import { cookies } from "next/headers";
import { validate } from "uuid"
import { isValidEmail } from "@/lib/utils";

export async function POST(request: Request) {
    try {

        const cookieStore = await cookies();

        const { fullName, email, password, confirmPassword, inviteCode, agreedToTos } = await request.json();


        if (!fullName || !email || !password || !confirmPassword || !inviteCode || !!agreedToTos == false || agreedToTos == null) {
            return Response.json({ error: "Invalid request" }, { status: 400 })
        }

        if (!isValidEmail(email)) {
            return Response.json({ error: "Invalid email address" }, { status: 400 })
        }

        if (!validate(inviteCode)) {
            return Response.json({ error: "Invalid invite code format" }, { status: 400 })
        }

        if (password !== confirmPassword) {
            return Response.json({ error: "Passwords do not match" }, { status: 400 })
        }

        if (password.lenght < 8 || password.length > 32) {
            return Response.json({ error: "Password needs to be longer than 8 chars but shorter than 32!" }, { status: 400 })
        }

        if (fullName.length < 5 || fullName.length > 40) {
            return Response.json({ error: "Fullname needs to be longer than 5 chars but shorter than 32!" }, { status: 400 })
        }

        await connectToDB();

        const checkInviteCode = await InviteCode.findOne({ inviteCode })

        if (!checkInviteCode || checkInviteCode.uses === checkInviteCode.maxUses) {
            return Response.json({ error: "Invite code is invalid or already used!" }, { status: 401 })
        }

        const checkUser = await User.findOne({ email })

        if (checkUser) {
            return Response.json({ error: "Email address already in use" }, { status: 401 })
        }

        const newUser = await User.create({ fullName: fullName, email: email, password: password, agreedToTos: agreedToTos });

        const token = generateToken({ userId: newUser._id, email: email, fullName: fullName })

        cookieStore.set("token_DO_NOT_SHARE", token.token, { httpOnly: true, expires: token.expiresAt, sameSite: "lax" })
        cookieStore.set("expiresAt", token.expiresAt.toUTCString(), { httpOnly: true, expires: token.expiresAt, sameSite: "lax" })

        await InviteCode.updateOne({ inviteCode: inviteCode }, { uses: checkInviteCode.uses + 1, usedBy: [...checkInviteCode.usedBy, newUser._id] })

        return Response.json({ success: true, user: { id: newUser._id, email: newUser.email, fullName: newUser.fullName } }, { status: 200 })
    } catch (error) {
        console.log(error)
        return Response.json({ error: "Internal server error" }, { status: 500 });
    }
}