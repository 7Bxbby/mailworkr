import {authenticateRequest} from "@/lib/jwt";
import Email from "@/lib/models/Email";

export async function POST(request: Request){
    try{

        const isAuthenticated = await authenticateRequest();

        if(!isAuthenticated){
            Response.json({error: 'Failed to authenticate request'}, {status: 500})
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