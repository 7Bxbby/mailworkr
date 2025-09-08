import { verifyAdminAccess } from "@/lib/jwt";
import InviteCode from "@/lib/models/Invite";
import { v4 as uuidv4 } from 'uuid';

export async function GET(){
    try {
        
        const user = await verifyAdminAccess();

        if(user.error){
            return user.response;
        }

        const codes = await InviteCode.find();

        return Response.json({ success: true, codes: codes }, { status: 200 })

    } catch (error) {
        console.log(error)
        Response.json({error: "Route not found!"}, {status: 404})
    }
}

export async function POST(request: Request){
    try {

        const user = await verifyAdminAccess();

        if(user.error){
            return user.response;
        }

        const {inviteCount, inviteUses} = await request.json();


        if(inviteUses < 1 || inviteCount < 1){
            return Response.json({error: "Invalid request"}, {status: 400})
        }

        const inviteCodes = []

        for(let i = 0; i < inviteCount; i++){
            let newInviteCode = uuidv4();

            while ((await InviteCode.find({inviteCode: newInviteCode})).length > 0){
                newInviteCode = uuidv4();
            }

            inviteCodes.push({inviteCode: newInviteCode, creator: user._id, uses: 0, maxUses: inviteUses});
        }

        const newInvites = await InviteCode.insertMany(inviteCodes)

        return Response.json({ success: true, inviteCodes: newInvites }, { status: 200 })

    } catch (error) {
        console.log(error)
        Response.json({error: "Route not found!"}, {status: 404})
    } 
}

export async function DELETE(request: Request){
    try {

        const user = await verifyAdminAccess();

        if(user.error){
            return user.response;
        }

        const {id} = await request.json();
        
        const inviteCode = await InviteCode.findOne({inviteCode: id});

        if(!inviteCode)
            return Response.json({error: "Invalid request"}, {status: 400});

        await InviteCode.updateOne({inviteCode: id}, {uses: inviteCode.maxUses});

        return Response.json({ success: true }, { status: 200 })

    } catch (error) {
        console.log(error)
        Response.json({error: "Route not found!"}, {status: 404})
    }
}