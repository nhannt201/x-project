import { getUserBasics } from "@/services/userServices";
import { AccountParams } from "@/types/user";
import AccountPageUI from "@/ui/Home/Account/AccountPageUI"


const fetchUserInfo = async () => {
    'use server';

    const user = await getUserBasics();
    if (user === null) return { email: 'unknown', user_info: null, uid: null }

    const { email, user_info, id: uid } = user
    return {
        email, user_info, uid
    }
}

async function AccountPage() {
    const user = await fetchUserInfo();
    return <AccountPageUI accountConfig={user as AccountParams} />
}

export default AccountPage