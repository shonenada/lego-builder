import { useLego, BRICK_SIZES, LEGO_COLORS } from '@/lib/stores/useLego';
import { Button } from './ui/button';
import { Trash2, Undo2, Redo2 } from 'lucide-react';

export function LegoUI() {
  const { 
    selectedSize, 
    selectedColor, 
    setSelectedSize, 
    setSelectedColor,
    clearAll,
    placedBricks,
    undo,
    redo,
    canUndo,
    canRedo
  } = useLego();
  
  return (
    <div className="absolute top-0 left-0 right-0 p-4 pointer-events-none">
      <div className="max-w-6xl mx-auto flex flex-col gap-4">
        {/* Title */}
        <div className="bg-white/90 backdrop-blur-sm rounded-lg shadow-lg p-4 pointer-events-auto">
          <h1 className="text-2xl font-bold text-gray-800 text-center">
            🧱 乐高拼图游戏
          </h1>
          <p className="text-sm text-gray-600 text-center mt-1">
            点击放置积木 · 自动吸附到网格 · 可堆叠
          </p>
        </div>
        
        {/* Control Panel */}
        <div className="bg-white/90 backdrop-blur-sm rounded-lg shadow-lg p-4 pointer-events-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Brick Size Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                积木类型
              </label>
              <div className="grid grid-cols-3 gap-2">
                {BRICK_SIZES.map((size) => (
                  <button
                    key={size.name}
                    onClick={() => setSelectedSize(size)}
                    className={`px-3 py-2 rounded-md text-sm font-medium transition-all ${
                      selectedSize.name === size.name
                        ? 'bg-blue-600 text-white shadow-md'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    {size.name}
                  </button>
                ))}
              </div>
            </div>
            
            {/* Color Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                颜色选择
              </label>
              <div className="grid grid-cols-4 gap-2">
                {LEGO_COLORS.map((color) => (
                  <button
                    key={color.value}
                    onClick={() => setSelectedColor(color.value)}
                    className={`w-full h-10 rounded-md transition-all ${
                      selectedColor === color.value
                        ? 'ring-4 ring-blue-500 ring-offset-2 scale-110'
                        : 'ring-2 ring-gray-300 hover:scale-105'
                    }`}
                    style={{ backgroundColor: color.value }}
                    title={color.name}
                  />
                ))}
              </div>
            </div>
            
            {/* Actions */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                操作
              </label>
              <div className="flex flex-col gap-2">
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    onClick={undo}
                    disabled={!canUndo()}
                    variant="outline"
                    className="w-full"
                  >
                    <Undo2 className="w-4 h-4 mr-2" />
                    撤销
                  </Button>
                  <Button
                    onClick={redo}
                    disabled={!canRedo()}
                    variant="outline"
                    className="w-full"
                  >
                    <Redo2 className="w-4 h-4 mr-2" />
                    重做
                  </Button>
                </div>
                <Button
                  onClick={clearAll}
                  disabled={placedBricks.length === 0}
                  variant="destructive"
                  className="w-full"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  清除全部
                </Button>
                <div className="bg-blue-50 rounded-md p-2">
                  <p className="text-xs text-gray-600 text-center">
                    已放置: <span className="font-bold text-blue-600">{placedBricks.length}</span> 块
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Instructions */}
        <div className="bg-blue-50/90 backdrop-blur-sm rounded-lg shadow-md p-3 pointer-events-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm text-gray-700">
            <div className="flex items-center gap-2">
              <span className="text-blue-600 font-bold">1.</span>
              <span>选择积木类型和颜色</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-blue-600 font-bold">2.</span>
              <span>在网格上点击放置积木</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-blue-600 font-bold">3.</span>
              <span>拖动旋转视角查看作品</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
