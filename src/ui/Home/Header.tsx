export default function Header() {
    return (
        <header className="flex justify-between items-center bg-gray-900 text-white p-4">
            {/* Tiêu đề nằm ở bên trái */}
            <a href="/"> <h1 className="text-xl font-bold">X Builder</h1></a>
        </header>
    );
}
