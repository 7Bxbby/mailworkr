import { verifyAdminAccess } from "@/lib/jwt";
import Email from "@/lib/models/Email";
import {connectToDB} from "@/lib/db";

export async function GET(){
    const user = await verifyAdminAccess();

    if(user.error){
        return user.response;
    }

    try {
        await connectToDB();

        const count = await Email.countDocuments();

        return Response.json({success: true, count: count}, {status: 200});

    } catch (error) {
        return Response.json({error: error}, {status: 404})
    }
}

export async function POST(request: Request){
    try{

        const user = await verifyAdminAccess();

        if(user.error){
            return user.response;
        }

        const {from: {email, fullName}, to, subject, content, receivedAt }: {from: {email: string, fullName: string}, to: string, subject: string, content: string, receivedAt: Date} = await request.json();

        console.log(email, fullName, to, subject, content, receivedAt)

        const newEmail = await Email.create({from: {email: email, fullName: fullName}, to: to, subject: subject, content: content, receivedAt: receivedAt})

        console.log(newEmail)

        return Response.json({success: true}, {status: 200})

    }catch(error){
        console.log(error)
        return Response.json({error: "Internal server error"}, {status: 500})
    }
}