import BlockComponent from "@/ui/Secured/BlockComponent";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const BlockPage: React.FC = async () => {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) {
        return redirect('/')
    }

    return (
        <BlockComponent />
    );
};

export default BlockPage;
