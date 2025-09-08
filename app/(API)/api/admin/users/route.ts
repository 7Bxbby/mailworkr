import { connectToDB } from "@/lib/db";
import { verifyAdminAccess, verifyToken } from "@/lib/jwt";
import User from "@/lib/models/User";
import { cookies } from "next/headers";

export async function GET(){
    try {

        const user = await verifyAdminAccess();

        if(user.error){
            return user.response;
        }

        const users = await User.find().select("-password -__v");

        return Response.json({ success: true, users: users }, { status: 200 })

    } catch (error) {
        console.log(error)
        Response.json({error: "Route not found!"}, {status: 404})
    }
}

export async function POST(request: Request){
   try{

       const user = await verifyAdminAccess();

       if(user.error){
           return user.response;
       }

       const {fullName, password, email, isAdmin} = await request.json();

       if(!fullName || !password || !email){
           return Response.json({error: "Invalid request"}, {status: 400})
       }

       await User.create({fullName: fullName, password: password, email: email, isAdmin: isAdmin, agreedToTos: false})

       return Response.json({success: true}, {status: 200})


   }catch(error){
       console.log(error)
       Response.json({error: "Route not found!"}, {status: 404})
   }
}

export async function DELETE(request: Request){
    try{

        const {id} = await request.json();

        const cookieStore = await cookies();

        const tokenValue = cookieStore.get("token_DO_NOT_SHARE")?.value
        
        if(!tokenValue)
            return Response.json({error: "Route not found!"}, {status: 404})
        
        const token = verifyToken(tokenValue);

        if (token == null)
            return Response.json({error: "Route not found!"}, {status: 404})

        await connectToDB();

        const user = await User.findById({_id: token.userId})
        if(!user.isAdmin)
            return Response.json({error: "Route not found!"}, {status: 404})

        await User.deleteOne({_id: id});

        return Response.json({ success: true }, { status: 200 })

    } catch (error) {
        console.log(error)
        Response.json({error: "Route not found!"}, {status: 404})
    }
}