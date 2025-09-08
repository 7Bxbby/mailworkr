import { connectToDB } from "@/lib/db";
import { verifyToken } from "@/lib/jwt";
import Email from "@/lib/models/Email";
import { cookies } from "next/headers";

export async function GET(){
    try{
        const cookieStore = await cookies();

        const tokenValue = cookieStore.get("token_DO_NOT_SHARE")?.value
        
        if(!tokenValue)
            return Response.json({error: "Route not found!"}, {status: 404})
        
        const token = verifyToken(tokenValue);

        if (token == null)
            return Response.json({error: "Route not found!"}, {status: 404})

        await connectToDB();

        const emails = await Email.find({$or: [{"from.email": token.email},{to: token.email}]}).select("-content");
        return Response.json({emails: emails}, {status: 200});

    } catch(error){
        console.log(error)
        return Response.json({error: "Internal Server Error"}, {status: 500})
    }
}