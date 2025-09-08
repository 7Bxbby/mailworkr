import { cookies } from "next/headers";

export async function POST(){
    try{
        const cookieStore = await cookies();
        
        cookieStore.delete("token_DO_NOT_SHARE")
        cookieStore.delete("expiresAt")

        return Response.json({success: true}, {status: 200});
    }catch(error){
        console.log(error)
        return Response.json({error: "Internal Server Error"}, {status: 500})
    }
}