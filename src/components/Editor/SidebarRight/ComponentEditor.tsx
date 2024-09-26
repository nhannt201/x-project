import { ComponentType } from "@/types/layout"
import { PencilSquareIcon } from "@heroicons/react/24/solid" // Import biểu tượng phù hợp từ Heroicons

type ComponentEditorProps = {
    component?: ComponentType
    editComponent: (newProps: Partial<ComponentType>) => void
    removeComponent: () => void
}

const ComponentEditor: React.FC<ComponentEditorProps> = ({ component, editComponent, removeComponent }) => {
    if (!component) {
        return (
            <div className="w-64 bg-gray-100 border-l border-gray-500">
                <div className="flex items-center justify-between p-2 bg-gray-800 h-12">

                    {/* Tiêu đề phía trái */}
                    <span className={`text-white text-lg font-semibold`}>
                        Editor
                    </span>


                </div>
            </div>
        )
    }
    return (
        <div className="w-64 bg-gray-100 border-l border-gray-500">
            {/* Nội dung sidebar bên phải */}

            <div className="flex items-center justify-between p-2 bg-gray-800 h-12">

                {/* Tiêu đề phía trái */}
                <span className={`text-white text-lg font-semibold`}>
                    Editor
                </span>


            </div>

            <div
                className="absolute z-50 bg-white border rounded shadow-lg p-4 m-4"
            >
                <h4 className="text-md font-semibold mb-2">Edit Component</h4>
                {component.type === 'text' && (
                    <div>
                        {/* Edit Content */}
                        <div className="mb-2">
                            <label className="block text-sm">Content:</label>
                            <textarea
                                name="content"
                                value={component.content}
                                onChange={(e) => {
                                    editComponent({ content: e.target.value })
                                }}
                                className="border p-1 w-full resize-none"
                                rows={3}
                            />
                        </div>
                        <div className="mb-2">
                            <label className="block text-sm">Font Size:</label>
                            <input
                                type="number"
                                name="fontSize"
                                value={component.fontSize || 16}
                                onChange={(e) => {
                                    const value = parseInt(e.target.value) || 16
                                    editComponent({ fontSize: value })
                                }}
                                className="border p-1 w-full"
                            />
                        </div>
                        <div className="mb-2">
                            <label className="block text-sm">Text Color:</label>
                            <input
                                type="color"
                                name="textColor"
                                value={component.textColor || '#000000'}
                                onChange={(e) => {
                                    editComponent({ textColor: e.target.value })
                                }}
                                className="border p-1 w-full"
                            />
                        </div>
                        <div className="mb-2">
                            <label className="block text-sm">Background Color:</label>
                            <input
                                type="color"
                                name="backgroundColor"
                                value={component.backgroundColor || '#ffffff'}
                                onChange={(e) => {
                                    editComponent({ backgroundColor: e.target.value })
                                }}
                                className="border p-1 w-full"
                            />
                        </div>
                    </div>
                )}
                {component.type === 'button' && (
                    <div>
                        {/* Edit Button Content */}
                        <div className="mb-2">
                            <label className="block text-sm">Button Text:</label>
                            <input
                                type="text"
                                name="content"
                                value={component.content}
                                onChange={(e) => {
                                    editComponent({ content: e.target.value })
                                }}
                                className="border p-1 w-full"
                            />
                        </div>
                        <div className="mb-2">
                            <label className="block text-sm">Button Color:</label>
                            <input
                                type="color"
                                name="backgroundColor"
                                value={component.backgroundColor || '#00ff00'}
                                onChange={(e) => {
                                    editComponent({ backgroundColor: e.target.value })
                                }}
                                className="border p-1 w-full"
                            />
                        </div>
                        <div className="mb-2">
                            <label className="block text-sm">Text Color:</label>
                            <input
                                type="color"
                                name="textColor"
                                value={component.textColor || '#ffffff'}
                                onChange={(e) => {
                                    editComponent({ textColor: e.target.value })
                                }}
                                className="border p-1 w-full"
                            />
                        </div>
                    </div>
                )}
                {/* Nút xóa */}
                <button
                    onClick={() => {
                        removeComponent()
                    }}
                    className="mt-4 w-full p-2 bg-red-500 text-white rounded hover:bg-red-600"
                >
                    Delete Component
                </button>
            </div>
        </div>
    )
}

export default ComponentEditor