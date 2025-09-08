import { connectToDB } from "@/lib/db";
import { verifyToken } from "@/lib/jwt";
import Email from "@/lib/models/Email";
import { cookies } from "next/headers";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    try {
        const cookieStore = await cookies();

        const tokenValue = cookieStore.get("token_DO_NOT_SHARE")?.value

        if (!tokenValue)
            return Response.json({ error: "Invalid request" }, { status: 401 });

        const token = verifyToken(tokenValue)

        if (!token)
            return Response.json({ error: "Invalid request" }, { status: 401 })

        await connectToDB();

        const email = await Email.findOne({
            _id: id,
            $or: [
                { to: token.email },
                { "from.email": token.email }
            ]
        });

        if (!email)
            return Response.json({ error: "Email not found!" }, { status: 404 })

        return Response.json({ success: true, email: email }, { status: 200 })

    } catch (error) {
        console.log(error)
        return Response.json({ error: "Internal server error" }, { status: 500 })
    }
}