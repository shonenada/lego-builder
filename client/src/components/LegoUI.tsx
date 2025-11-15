import { useLego, BRICK_SIZES, LEGO_COLORS } from '@/lib/stores/useLego';
import { Button } from './ui/button';
import { Trash2, Undo2, Redo2, Save, FolderOpen } from 'lucide-react';
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';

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
    canRedo,
    loadBricks
  } = useLego();
  
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [loadDialogOpen, setLoadDialogOpen] = useState(false);
  const [creationName, setCreationName] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [savedCreations, setSavedCreations] = useState<any[]>([]);
  const [isLoadingList, setIsLoadingList] = useState(false);
  
  const handleSave = async () => {
    if (!creationName.trim() || placedBricks.length === 0) return;
    
    setIsSaving(true);
    try {
      const response = await fetch('/api/creations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: creationName,
          bricksData: placedBricks
        })
      });
      
      if (response.ok) {
        setSaveDialogOpen(false);
        setCreationName('');
        alert('作品保存成功！');
      } else {
        alert('保存失败，请重试');
      }
    } catch (error) {
      console.error('Error saving creation:', error);
      alert('保存失败，请重试');
    } finally {
      setIsSaving(false);
    }
  };
  
  const fetchCreations = async () => {
    setIsLoadingList(true);
    try {
      const response = await fetch('/api/creations');
      if (response.ok) {
        const data = await response.json();
        setSavedCreations(data);
      }
    } catch (error) {
      console.error('Error fetching creations:', error);
    } finally {
      setIsLoadingList(false);
    }
  };
  
  const handleLoad = async (creation: any) => {
    loadBricks(creation.bricksData);
    setLoadDialogOpen(false);
    alert(`已加载作品: ${creation.name}`);
  };
  
  const handleOpenLoadDialog = () => {
    setLoadDialogOpen(true);
    fetchCreations();
  };
  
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
                <div className="grid grid-cols-2 gap-2">
                  <Dialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen}>
                    <DialogTrigger asChild>
                      <Button
                        disabled={placedBricks.length === 0}
                        variant="default"
                        className="w-full"
                      >
                        <Save className="w-4 h-4 mr-2" />
                        保存
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="bg-white">
                      <DialogHeader>
                        <DialogTitle>保存作品</DialogTitle>
                      </DialogHeader>
                      <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                          <Label htmlFor="name">作品名称</Label>
                          <Input
                            id="name"
                            value={creationName}
                            onChange={(e) => setCreationName(e.target.value)}
                            placeholder="输入作品名称..."
                            className="bg-white"
                          />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button
                          onClick={handleSave}
                          disabled={!creationName.trim() || isSaving}
                        >
                          {isSaving ? '保存中...' : '确认保存'}
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                  <Dialog open={loadDialogOpen} onOpenChange={setLoadDialogOpen}>
                    <DialogTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={handleOpenLoadDialog}
                      >
                        <FolderOpen className="w-4 h-4 mr-2" />
                        加载
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="bg-white max-h-[80vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>加载作品</DialogTitle>
                      </DialogHeader>
                      <div className="grid gap-2 py-4">
                        {isLoadingList ? (
                          <p className="text-gray-500 text-center py-8">加载中...</p>
                        ) : savedCreations.length === 0 ? (
                          <p className="text-gray-500 text-center py-8">暂无保存的作品</p>
                        ) : (
                          savedCreations.map((creation) => (
                            <div
                              key={creation.id}
                              className="border rounded-lg p-3 hover:bg-gray-50 cursor-pointer"
                              onClick={() => handleLoad(creation)}
                            >
                              <h3 className="font-medium text-gray-900">{creation.name}</h3>
                              <p className="text-sm text-gray-600 mt-1">
                                {creation.bricksData?.length || 0} 块积木
                              </p>
                              <p className="text-xs text-gray-400 mt-1">
                                {new Date(creation.createdAt).toLocaleString('zh-CN')}
                              </p>
                            </div>
                          ))
                        )}
                      </div>
                    </DialogContent>
                  </Dialog>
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
