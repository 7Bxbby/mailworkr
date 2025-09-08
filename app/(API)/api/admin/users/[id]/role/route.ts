import { verifyAdminAccess } from "@/lib/jwt";
import User from "@/lib/models/User";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {

        const user = await verifyAdminAccess();

        if (user.error) {
            return user.response;
        }


        const { id } = await params;
        const { isAdmin } = await request.json();


        await User.updateOne({ _id: id }, { isAdmin })

        return Response.json({ success: true }, { status: 200 })


    } catch (error) {
        console.log(error)
        return Response.json({ error: "Internal server error" }, { status: 500 })
    }

}