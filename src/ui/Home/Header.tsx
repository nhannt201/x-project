
// interface HeaderProps {
//     balance: number; // số dư hiện tại
// }

const Header: React.FC = () => {
    const balance = 1000000;

    return (
        <header className="flex justify-between items-center bg-gray-900 text-white p-4">
            {/* Tiêu đề nằm ở bên trái */}
            <a href="/">
                <h1 className="text-xl font-bold">X Builder</h1>
            </a>

            {/* Số dư nằm ở bên phải */}
            <div className="flex items-center space-x-4">
                <p className="text-lg">Số dư:</p>
                <p className="text-lg font-semibold text-green-400">
                    {balance.toLocaleString()} VND
                </p>
            </div>
        </header>
    );
};

export default Header;
