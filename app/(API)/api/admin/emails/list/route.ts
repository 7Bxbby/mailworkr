import { connectToDB } from "@/lib/db";
import { verifyAdminAccess } from "@/lib/jwt";
import Email from "@/lib/models/Email";

export async function GET(){
    try{
        const response = await verifyAdminAccess();

        if(response.error){
            return response.message;
        }

        await connectToDB();

        const emails = await Email.find().select("-subject -content -__v");
        
        return Response.json({success: true, emails: emails}, {status: 200})


    }catch(error){
        console.log(error)
        return Response.json({error: "Internal server error"}, {status: 500})
    }
}