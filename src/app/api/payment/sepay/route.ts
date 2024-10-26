import { NextResponse } from 'next/server';

// Định nghĩa giao diện TypeScript cho dữ liệu giao dịch
interface TransactionData {
    gateway: string;
    transactionDate: string; // Định dạng ISO 8601 khuyến nghị
    accountNumber: string;
    subAccount: string | null;
    code: string;
    content: string;
    transferType: 'in' | 'out'; // Giả sử chỉ có hai loại
    description: string | null;
    transferAmount: number;
    referenceCode: string;
    accumulated: number;
    id: number;
}

export async function POST(request: Request) {
    try {
        // 1. Kiểm tra Header Content-Type
        const contentType = request.headers.get('Content-Type') || request.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
            return NextResponse.json(
                { message: 'Content-Type phải là application/json.' },
                { status: 415 } // Unsupported Media Type
            );
        }

        // 2. Kiểm tra Header Authorization
        const authHeader = request.headers.get('Authorization') || request.headers.get('authorization');
        const expectedAuth = `Apikey ${process.env.SEPAY_ACCEPT_KEY}`;

        if (!authHeader || authHeader !== expectedAuth) {
            return NextResponse.json(
                { message: 'Không hợp lệ hoặc thiếu header Authorization.' },
                { status: 401 } // Unauthorized
            );
        }

        // 3. Lấy dữ liệu JSON từ body yêu cầu
        const input: unknown = await request.json();

        // 4. Kiểm tra và xác thực dữ liệu
        if (!validateTransactionData(input)) {
            return NextResponse.json(
                { message: 'Dữ liệu JSON không hợp lệ hoặc thiếu các trường bắt buộc.' },
                { status: 400 } // Bad Request
            );
        }

        const transactionData = input as TransactionData;

        // // 5. Định nghĩa đường dẫn tới file data.json
        // const dataFilePath = path.join(process.cwd(), 'data.json');
        //
        // // 6. Chuyển đổi dữ liệu thành chuỗi JSON với định dạng đẹp và hỗ trợ Unicode
        // const jsonData = JSON.stringify(transactionData, null, 2);


        // 8. Trả về phản hồi thành công
        return NextResponse.json(
            { message: 'Dữ liệu đã được ghi đè thành công.', data: transactionData },
            { status: 200 }
        );

    } catch (error) {
        console.error('Lỗi khi xử lý yêu cầu:', error);

        // Kiểm tra lỗi JSON không hợp lệ
        if (error instanceof SyntaxError) {
            return NextResponse.json(
                { message: 'Dữ liệu JSON không hợp lệ.' },
                { status: 400 }
            );
        }

        // Lỗi khác
        return NextResponse.json(
            { message: 'Lỗi khi ghi dữ liệu vào file.' },
            { status: 500 }
        );
    }
}

// Hàm kiểm tra và xác thực dữ liệu đầu vào
function validateTransactionData(data: any): data is TransactionData {
    if (typeof data !== 'object' || data === null) return false;

    const {
        gateway,
        transactionDate,
        accountNumber,
        subAccount,
        code,
        content,
        transferType,
        description,
        transferAmount,
        referenceCode,
        accumulated,
        id,
    } = data;

    // Kiểm tra các trường bắt buộc và kiểu dữ liệu
    if (
        typeof gateway !== 'string' ||
        typeof transactionDate !== 'string' ||
        typeof accountNumber !== 'string' ||
        (subAccount !== null && typeof subAccount !== 'string') ||
        typeof code !== 'string' ||
        typeof content !== 'string' ||
        (transferType !== 'in' && transferType !== 'out') ||
        (description !== null && typeof description !== 'string') ||
        typeof transferAmount !== 'number' ||
        typeof referenceCode !== 'string' ||
        typeof accumulated !== 'number' ||
        typeof id !== 'number'
    ) {
        return false;
    }

    // Optional: Kiểm tra định dạng ngày tháng
    const date = new Date(transactionDate);
    if (isNaN(date.getTime())) {
        return false;
    }

    return true;
}
