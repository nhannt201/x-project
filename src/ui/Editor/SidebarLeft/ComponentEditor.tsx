import { ComponentType } from "@/types/layout"

type ComponentEditorProps = {
    component?: ComponentType
    editComponent: (newProps: Partial<ComponentType>) => void
    removeComponent: () => void
}
// Sau bổ sung cho phép hiển thị nội dung overflow ra khỏi grid item không.

const ComponentEditor: React.FC<ComponentEditorProps> = ({ component, editComponent, removeComponent }) => {
    return (
        <div className="flex flex-col h-full w-full">
            <h4 className="text-md font-semibold mb-2">Edit Component</h4>

            <div
                className="bg-white border rounded shadow-lg p-4 "
            >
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