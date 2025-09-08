import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Trash, Snowflake } from "lucide-react";

export default function DangerAccountPage(){
    return(
        <div className="flex flex-col flex-1 items-center justify-center">
            <p className="text-xl">Delete or disable your account</p>
            <div className="w-full px-10">
            <Table className="">
                <TableHeader>
                    <TableRow>
                        <TableHead>Available actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    <TableRow>
                        <TableCell className="flex flex-row gap-2 items-center">
                            <Trash/>
                            <div>
                                <p>Delete your account</p>
                                <p className="text-sm text-neutral-600">This action cannot be undone after the 30 day wait.</p>
                            </div>
                        </TableCell>
                        <TableCell className="text-center">
                            <Button disabled variant={"destructive"}>Delete</Button>
                        </TableCell>
                    </TableRow>
                    <TableRow>
                        <TableCell className="flex flex-row gap-2 items-center">
                            <Snowflake/>
                            <div>
                                <p>Freeze your account</p>
                                <p className="text-sm text-neutral-600">Use this if you want to stop using this service but don&apos;t want to delete your account yet.</p>
                            </div>
                        </TableCell>
                        <TableCell className="text-center">
                            <Button disabled variant={"destructive"}>Disable</Button>
                        </TableCell>
                    </TableRow>
                </TableBody>
            </Table>
            </div>
        </div>
    )
}