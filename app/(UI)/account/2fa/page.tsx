import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { KeyRound, Smartphone, Usb } from "lucide-react";

export default function MfaAccountPage(){

    return(
        <div className="flex flex-col flex-1 items-center justify-center">
            <p className="text-xl">Setup 2FA on your account</p>
            <div className="w-full px-10">
            <Table className="">
                <TableHeader>
                    <TableRow>
                        <TableHead>Two-factor methods</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    <TableRow>
                        <TableCell className="flex flex-row gap-2 items-center">
                            <Smartphone/>
                            <div>
                                <p>Authenticator app</p>
                                <p className="text-sm text-neutral-600">Use an app or a browser extension that generates codes on demand.</p>
                            </div>
                        </TableCell>
                        <TableCell className="text-center">
                            <Button disabled>Enable</Button>
                        </TableCell>
                    </TableRow>
                    <TableRow>
                        <TableCell className="flex flex-row gap-2 items-center">
                            <KeyRound/>
                            <div>
                                <p>Passkey</p>
                                <p className="text-sm text-neutral-600">Use an app or a browser extension that validates your identity.</p>
                            </div>
                        </TableCell>
                        <TableCell className="text-center">
                            <Button disabled>Enable</Button>
                        </TableCell>
                    </TableRow>
                    <TableRow>
                        <TableCell className="flex flex-row gap-2 items-center">
                            <Usb/>
                            <div>
                                <p>Hardware key</p>
                                <p className="text-sm text-neutral-600">Use a hardware key that validates your identity.</p>
                            </div>
                        </TableCell>
                        <TableCell className="text-center">
                            <Button disabled>Enable</Button>
                        </TableCell>
                    </TableRow>
                </TableBody>
            </Table>
            </div>
        </div>
    )
}