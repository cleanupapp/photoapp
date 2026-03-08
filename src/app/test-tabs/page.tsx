import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function TestTabs() {
    return (
        <div className="p-10 max-w-sm border bg-red-50">
            <h1 className="mb-4">Testing Tab Overflow Wrap</h1>
            <Tabs defaultValue="1">
                <TabsList className="flex flex-wrap h-auto w-full mb-4 p-1 justify-start sm:justify-center gap-1">
                    <TabsTrigger value="1" className="flex-1 font-body text-xs min-w-[70px]">Presets</TabsTrigger>
                    <TabsTrigger value="2" className="flex-1 font-body text-xs min-w-[70px]">Models</TabsTrigger>
                    <TabsTrigger value="3" className="flex-1 font-body text-xs min-w-[70px]">Scenes</TabsTrigger>
                    <TabsTrigger value="4" className="flex-1 font-body text-xs min-w-[70px]">Wardrobe</TabsTrigger>
                    <TabsTrigger value="5" className="flex-1 font-body text-xs min-w-[70px]">Manual</TabsTrigger>
                </TabsList>
            </Tabs>
        </div>
    );
}
