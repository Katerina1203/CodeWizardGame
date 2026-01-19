import { useState, useEffect } from 'react';
import { Link } from 'react-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  adminGetTree,
  adminGetNpcs,
  adminGetQuests,
  adminGetCinematics,
  adminGetSkillCategories,
  adminGetAchievements,
  adminCreateLevel,
  adminUpdateLevel,
  adminDeleteLevel,
  adminCreateNpc,
  adminUpdateNpc,
  adminDeleteNpc,
  adminCreateQuest,
  adminUpdateQuest,
  adminDeleteQuest,
  adminAddNpcToLevel,
  adminUpdateLevelNpc,
  adminRemoveNpcFromLevel,
  adminAssignQuestToNpc,
  adminRemoveQuestFromNpc,
  adminCreateCinematic,
  adminUpdateCinematic,
  adminDeleteCinematic,
  type AdminLevel,
  type AdminNpc,
  type AdminQuest,
  type AdminTreeLevel,
  type AdminCinematic,
  type AdminLevelNpc,
} from '@/lib/api';

import {
  Gamepad2,
  Play,
  User,
  BarChart3,
  LogOut,
  ChevronLeft,
} from 'lucide-react';
import { logout } from '@/lib/auth';

export default function AdminPage() {
  const queryClient = useQueryClient();

  // Data queries
  const { data: treeData, isLoading: treeLoading } = useQuery({
    queryKey: ['admin', 'tree'],
    queryFn: adminGetTree,
  });

  const { data: npcsData } = useQuery({
    queryKey: ['admin', 'npcs'],
    queryFn: adminGetNpcs,
  });

  const { data: questsData } = useQuery({
    queryKey: ['admin', 'quests'],
    queryFn: adminGetQuests,
  });

  const { data: cinematicsData } = useQuery({
    queryKey: ['admin', 'cinematics'],
    queryFn: adminGetCinematics,
  });

  const { data: categoriesData } = useQuery({
    queryKey: ['admin', 'categories'],
    queryFn: adminGetSkillCategories,
  });

  const { data: achievementsData } = useQuery({
    queryKey: ['admin', 'achievements'],
    queryFn: adminGetAchievements,
  });

  // Dialog states
  const [levelDialog, setLevelDialog] = useState<{ open: boolean; mode: 'create' | 'edit'; data?: AdminLevel }>({ open: false, mode: 'create' });
  const [npcDialog, setNpcDialog] = useState<{ open: boolean; mode: 'create' | 'edit'; data?: AdminNpc }>({ open: false, mode: 'create' });
  const [questDialog, setQuestDialog] = useState<{ open: boolean; mode: 'create' | 'edit'; data?: AdminQuest }>({ open: false, mode: 'create' });
  const [cinematicDialog, setCinematicDialog] = useState<{ open: boolean; mode: 'create' | 'edit'; data?: AdminCinematic }>({ open: false, mode: 'create' });
  const [addNpcToLevelDialog, setAddNpcToLevelDialog] = useState<{ open: boolean; levelId: string | null }>({ open: false, levelId: null });
  const [addQuestToNpcDialog, setAddQuestToNpcDialog] = useState<{ open: boolean; levelNpcId: string | null }>({ open: false, levelNpcId: null });
  const [editLevelNpcDialog, setEditLevelNpcDialog] = useState<{ open: boolean; data: AdminLevelNpc | null }>({ open: false, data: null });
  const [deleteConfirmDialog, setDeleteConfirmDialog] = useState<{ open: boolean; type: string; id: string; name: string } | null>(null);

  // Collapsible states
  const [expandedLevels, setExpandedLevels] = useState<Set<string>>(new Set());
  const [expandedNpcs, setExpandedNpcs] = useState<Set<string>>(new Set());

  const toggleLevel = (id: string) => {
    const newSet = new Set(expandedLevels);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setExpandedLevels(newSet);
  };

  const toggleNpc = (id: string) => {
    const newSet = new Set(expandedNpcs);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setExpandedNpcs(newSet);
  };

  // Mutations
  const createLevelMutation = useMutation({
    mutationFn: adminCreateLevel,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'tree'] });
      setLevelDialog({ open: false, mode: 'create' });
    },
  });

  const updateLevelMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<AdminLevel> }) => adminUpdateLevel(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'tree'] });
      setLevelDialog({ open: false, mode: 'create' });
    },
  });

  const deleteLevelMutation = useMutation({
    mutationFn: adminDeleteLevel,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'tree'] });
      setDeleteConfirmDialog(null);
    },
  });

  const createNpcMutation = useMutation({
    mutationFn: adminCreateNpc,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'npcs'] });
      setNpcDialog({ open: false, mode: 'create' });
    },
  });

  const updateNpcMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<AdminNpc> }) => adminUpdateNpc(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'npcs'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'tree'] });
      setNpcDialog({ open: false, mode: 'create' });
    },
  });

  const deleteNpcMutation = useMutation({
    mutationFn: adminDeleteNpc,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'npcs'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'tree'] });
      setDeleteConfirmDialog(null);
    },
  });

  const createQuestMutation = useMutation({
    mutationFn: adminCreateQuest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'quests'] });
      setQuestDialog({ open: false, mode: 'create' });
    },
  });

  const updateQuestMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<AdminQuest> }) => adminUpdateQuest(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'quests'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'tree'] });
      setQuestDialog({ open: false, mode: 'create' });
    },
  });

  const deleteQuestMutation = useMutation({
    mutationFn: adminDeleteQuest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'quests'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'tree'] });
      setDeleteConfirmDialog(null);
    },
  });

  const addNpcToLevelMutation = useMutation({
    mutationFn: adminAddNpcToLevel,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'tree'] });
      setAddNpcToLevelDialog({ open: false, levelId: null });
    },
  });

  const removeNpcFromLevelMutation = useMutation({
    mutationFn: adminRemoveNpcFromLevel,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'tree'] });
      setDeleteConfirmDialog(null);
    },
  });

  const updateLevelNpcMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: { positionX?: number; positionY?: number; npcId?: string } }) => adminUpdateLevelNpc(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'tree'] });
      setEditLevelNpcDialog({ open: false, data: null });
    },
  });

  const assignQuestToNpcMutation = useMutation({
    mutationFn: adminAssignQuestToNpc,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'tree'] });
      setAddQuestToNpcDialog({ open: false, levelNpcId: null });
    },
  });

  const removeQuestFromNpcMutation = useMutation({
    mutationFn: adminRemoveQuestFromNpc,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'tree'] });
      setDeleteConfirmDialog(null);
    },
  });

  const createCinematicMutation = useMutation({
    mutationFn: adminCreateCinematic,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'cinematics'] });
      setCinematicDialog({ open: false, mode: 'create' });
    },
  });

  const updateCinematicMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<AdminCinematic> }) => adminUpdateCinematic(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'cinematics'] });
      setCinematicDialog({ open: false, mode: 'create' });
    },
  });

  const deleteCinematicMutation = useMutation({
    mutationFn: adminDeleteCinematic,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'cinematics'] });
      setDeleteConfirmDialog(null);
    },
  });

  const handleDelete = () => {
    if (!deleteConfirmDialog) return;
    const { type, id } = deleteConfirmDialog;

    switch (type) {
      case 'level':
        deleteLevelMutation.mutate(id);
        break;
      case 'npc':
        deleteNpcMutation.mutate(id);
        break;
      case 'quest':
        deleteQuestMutation.mutate(id);
        break;
      case 'levelNpc':
        removeNpcFromLevelMutation.mutate(id);
        break;
      case 'levelNpcQuest':
        removeQuestFromNpcMutation.mutate(id);
        break;
      case 'cinematic':
        deleteCinematicMutation.mutate(id);
        break;
    }
  };

  return (
    <div className="min-h-screen grid-bg">
      {/* Header */}
      <header className="border-b-2 border-primary/30">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary/20 pixel-corners flex items-center justify-center">
              <Gamepad2 className="w-5 h-5 text-primary" />
            </div>
            <span className="text-xl font-pixel text-primary">CODE WIZARD</span>
          </Link>
          <nav className="flex items-center gap-2">
            <Link to="/game">
              <button className="flex items-center gap-2 px-3 py-2 text-muted-foreground hover:text-primary transition-colors">
                <Play className="w-4 h-4" />
                <span className="text-sm">Play</span>
              </button>
            </Link>
            <Link to="/stats">
              <button className="flex items-center gap-2 px-3 py-2 text-muted-foreground hover:text-primary transition-colors">
                <BarChart3 className="w-4 h-4" />
                <span className="text-sm">Stats</span>
              </button>
            </Link>
            <Link to="/account">
              <button className="flex items-center gap-2 px-3 py-2 text-primary">
                <User className="w-4 h-4" />
                <span className="text-sm font-pixel">Account</span>
              </button>
            </Link>
            <button
              onClick={() => logout()}
              className="flex items-center gap-2 px-3 py-2 text-muted-foreground hover:text-destructive transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="text-sm">Logout</span>
            </button>
          </nav>
        </div>
      </header>


      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <Tabs defaultValue="levels" className="w-full">
          <TabsList className="pixel-border bg-card/80 mb-6">
            <TabsTrigger value="levels">Levels</TabsTrigger>
            <TabsTrigger value="npcs">NPCs</TabsTrigger>
            <TabsTrigger value="quests">Quests</TabsTrigger>
            <TabsTrigger value="cinematics">Cinematics</TabsTrigger>
            <TabsTrigger value="other">Other</TabsTrigger>
          </TabsList>

          {/* Levels Tab */}
          <TabsContent value="levels">
            <Card className="pixel-border bg-card/80">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Levels & NPC Assignments</CardTitle>
                <Button onClick={() => setLevelDialog({ open: true, mode: 'create' })}>
                  + Add Level
                </Button>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[600px]">
                  {treeLoading ? (
                    <div className="text-muted-foreground">Loading...</div>
                  ) : (
                    <div className="space-y-2">
                      {treeData?.tree.map((level) => (
                        <Collapsible key={level.id} open={expandedLevels.has(level.id)} onOpenChange={() => toggleLevel(level.id)}>
                          <div className="flex items-center gap-2 p-3 bg-background/50 rounded-lg">
                            <CollapsibleTrigger className="flex-1 flex items-center gap-2 text-left">
                              <span className="text-primary">{expandedLevels.has(level.id) ? '▼' : '▶'}</span>
                              <span className="font-pixel">Level {level.order}: {level.name}</span>
                              <Badge>{level.npcs.length} NPCs</Badge>
                            </CollapsibleTrigger>
                            <Button size="sm" variant="outline" onClick={() => setLevelDialog({ open: true, mode: 'edit', data: level })}>
                              Edit
                            </Button>
                            <Button size="sm" variant="destructive" onClick={() => setDeleteConfirmDialog({ open: true, type: 'level', id: level.id, name: level.name })}>
                              Del
                            </Button>
                          </div>
                          <CollapsibleContent className="pl-6 mt-2 space-y-2">
                            <Button size="sm" variant="outline" className="w-full" onClick={() => setAddNpcToLevelDialog({ open: true, levelId: level.id })}>
                              + Add NPC to Level
                            </Button>
                            {level.npcs.map((levelNpc) => (
                              <Collapsible key={levelNpc.id} open={expandedNpcs.has(levelNpc.id)} onOpenChange={() => toggleNpc(levelNpc.id)}>
                                <div className="flex items-center gap-2 p-2 bg-background/80 rounded ml-4">
                                  <CollapsibleTrigger className="flex-1 flex items-center gap-2 text-left">
                                    <span className="text-primary text-sm">{expandedNpcs.has(levelNpc.id) ? '▼' : '▶'}</span>
                                    <span>{levelNpc.npcName}</span>
                                    <span className="text-muted-foreground text-sm">({levelNpc.positionX}, {levelNpc.positionY})</span>
                                    <Badge variant="secondary">{levelNpc.quests.length} quests</Badge>
                                  </CollapsibleTrigger>
                                  <Button size="sm" variant="outline" className="h-6 text-xs" onClick={() => setEditLevelNpcDialog({ open: true, data: levelNpc })}>
                                    Edit Pos
                                  </Button>
                                  <Button size="sm" variant="destructive" className="h-6 text-xs" onClick={() => setDeleteConfirmDialog({ open: true, type: 'levelNpc', id: levelNpc.id, name: levelNpc.npcName || 'NPC' })}>
                                    Remove
                                  </Button>
                                </div>
                                <CollapsibleContent className="pl-12 mt-1 space-y-1">
                                  <Button size="sm" variant="outline" className="h-6 text-xs" onClick={() => setAddQuestToNpcDialog({ open: true, levelNpcId: levelNpc.id })}>
                                    + Assign Quest
                                  </Button>
                                  {levelNpc.quests.map((quest) => (
                                    <div key={quest.id} className="flex items-center gap-2 p-1 bg-background rounded text-sm">
                                      <span className="flex-1">{quest.questName}</span>
                                      <Badge variant="outline">order: {quest.order}</Badge>
                                      <Button size="sm" variant="destructive" className="h-5 text-xs px-1" onClick={() => setDeleteConfirmDialog({ open: true, type: 'levelNpcQuest', id: quest.id, name: quest.questName || 'Quest' })}>
                                        X
                                      </Button>
                                    </div>
                                  ))}
                                </CollapsibleContent>
                              </Collapsible>
                            ))}
                          </CollapsibleContent>
                        </Collapsible>
                      ))}
                    </div>
                  )}
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          {/* NPCs Tab */}
          <TabsContent value="npcs">
            <Card className="pixel-border bg-card/80">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>NPC Definitions</CardTitle>
                <Button onClick={() => setNpcDialog({ open: true, mode: 'create' })}>
                  + Add NPC
                </Button>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[600px]">
                  <div className="space-y-2">
                    {npcsData?.npcs.map((npc) => (
                      <div key={npc.id} className="flex items-center gap-4 p-3 bg-background/50 rounded-lg">
                        <div className="flex-1">
                          <div className="font-pixel">{npc.name}</div>
                          <div className="text-sm text-muted-foreground">Sprite: {npc.sprite} | ID: {npc.id}</div>
                          {npc.description && <div className="text-sm text-muted-foreground">{npc.description}</div>}
                        </div>
                        <Button size="sm" variant="outline" onClick={() => setNpcDialog({ open: true, mode: 'edit', data: npc })}>
                          Edit
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => setDeleteConfirmDialog({ open: true, type: 'npc', id: npc.id, name: npc.name })}>
                          Delete
                        </Button>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Quests Tab */}
          <TabsContent value="quests">
            <Card className="pixel-border bg-card/80">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Quest Definitions</CardTitle>
                <Button onClick={() => setQuestDialog({ open: true, mode: 'create' })}>
                  + Add Quest
                </Button>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[600px]">
                  <div className="space-y-2">
                    {questsData?.quests.map((quest) => (
                      <div key={quest.id} className="flex items-center gap-4 p-3 bg-background/50 rounded-lg">
                        <div className="flex-1">
                          <div className="font-pixel">{quest.name}</div>
                          <div className="text-sm text-muted-foreground">
                            {quest.difficulty} | {quest.xpReward} XP | fn: {quest.functionName}
                          </div>
                          <div className="text-sm text-muted-foreground line-clamp-1">{quest.description}</div>
                        </div>
                        <Badge>{quest.testCount} tests</Badge>
                        <Button size="sm" variant="outline" onClick={() => setQuestDialog({ open: true, mode: 'edit', data: quest })}>
                          Edit
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => setDeleteConfirmDialog({ open: true, type: 'quest', id: quest.id, name: quest.name })}>
                          Delete
                        </Button>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Cinematics Tab */}
          <TabsContent value="cinematics">
            <Card className="pixel-border bg-card/80">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Cinematics</CardTitle>
                <Button onClick={() => setCinematicDialog({ open: true, mode: 'create' })}>
                  + Add Cinematic
                </Button>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[600px]">
                  <div className="space-y-2">
                    {cinematicsData?.cinematics.map((cinematic) => (
                      <div key={cinematic.id} className="flex items-center gap-4 p-3 bg-background/50 rounded-lg">
                        <div className="flex-1">
                          <div className="font-pixel">{cinematic.name}</div>
                          <div className="text-sm text-muted-foreground">
                            Trigger: {cinematic.triggerType}
                            {cinematic.triggerLevelId && ` (${cinematic.triggerLevelId})`}
                            | Order: {cinematic.displayOrder}
                          </div>
                          {cinematic.description && <div className="text-sm text-muted-foreground">{cinematic.description}</div>}
                        </div>
                        <Badge>
                          {Array.isArray(cinematic.scriptJson) ? cinematic.scriptJson.length : 0} frames
                        </Badge>
                        <Button size="sm" variant="outline" onClick={() => setCinematicDialog({ open: true, mode: 'edit', data: cinematic })}>
                          Edit
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => setDeleteConfirmDialog({ open: true, type: 'cinematic', id: cinematic.id, name: cinematic.name })}>
                          Delete
                        </Button>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Other Tab */}
          <TabsContent value="other">
            <div className="grid grid-cols-2 gap-6">
              <Card className="pixel-border bg-card/80">
                <CardHeader>
                  <CardTitle>Skill Categories</CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[300px]">
                    <div className="space-y-2">
                      {categoriesData?.categories.map((cat) => (
                        <div key={cat.id} className="p-3 bg-background/50 rounded-lg">
                          <div className="font-pixel">{cat.icon} {cat.name}</div>
                          {cat.description && <div className="text-sm text-muted-foreground">{cat.description}</div>}
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>

              <Card className="pixel-border bg-card/80">
                <CardHeader>
                  <CardTitle>Achievements</CardTitle>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-[300px]">
                    <div className="space-y-2">
                      {achievementsData?.achievements.map((ach) => (
                        <div key={ach.id} className="p-3 bg-background/50 rounded-lg">
                          <div className="font-pixel">{ach.icon} {ach.name}</div>
                          <div className="text-sm text-muted-foreground">{ach.description} | {ach.xpReward} XP</div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>

      {/* Level Dialog */}
      <LevelDialog
        open={levelDialog.open}
        mode={levelDialog.mode}
        data={levelDialog.data}
        onClose={() => setLevelDialog({ open: false, mode: 'create' })}
        onSave={(data) => {
          if (levelDialog.mode === 'create') {
            createLevelMutation.mutate(data);
          } else if (levelDialog.data) {
            updateLevelMutation.mutate({ id: levelDialog.data.id, data });
          }
        }}
      />

      {/* NPC Dialog */}
      <NpcDialog
        open={npcDialog.open}
        mode={npcDialog.mode}
        data={npcDialog.data}
        onClose={() => setNpcDialog({ open: false, mode: 'create' })}
        onSave={(data) => {
          if (npcDialog.mode === 'create') {
            createNpcMutation.mutate(data);
          } else if (npcDialog.data) {
            updateNpcMutation.mutate({ id: npcDialog.data.id, data });
          }
        }}
      />

      {/* Quest Dialog */}
      <QuestDialog
        open={questDialog.open}
        mode={questDialog.mode}
        data={questDialog.data}
        categories={categoriesData?.categories || []}
        onClose={() => setQuestDialog({ open: false, mode: 'create' })}
        onSave={(data) => {
          if (questDialog.mode === 'create') {
            createQuestMutation.mutate(data);
          } else if (questDialog.data) {
            updateQuestMutation.mutate({ id: questDialog.data.id, data });
          }
        }}
      />

      {/* Cinematic Dialog */}
      <CinematicDialog
        open={cinematicDialog.open}
        mode={cinematicDialog.mode}
        data={cinematicDialog.data}
        levels={treeData?.tree || []}
        onClose={() => setCinematicDialog({ open: false, mode: 'create' })}
        onSave={(data) => {
          if (cinematicDialog.mode === 'create') {
            createCinematicMutation.mutate(data);
          } else if (cinematicDialog.data) {
            updateCinematicMutation.mutate({ id: cinematicDialog.data.id, data });
          }
        }}
      />

      {/* Add NPC to Level Dialog */}
      <AddNpcToLevelDialog
        open={addNpcToLevelDialog.open}
        levelId={addNpcToLevelDialog.levelId}
        npcs={npcsData?.npcs || []}
        onClose={() => setAddNpcToLevelDialog({ open: false, levelId: null })}
        onSave={(data) => addNpcToLevelMutation.mutate(data)}
      />

      {/* Add Quest to NPC Dialog */}
      <AddQuestToNpcDialog
        open={addQuestToNpcDialog.open}
        levelNpcId={addQuestToNpcDialog.levelNpcId}
        quests={questsData?.quests || []}
        onClose={() => setAddQuestToNpcDialog({ open: false, levelNpcId: null })}
        onSave={(data) => assignQuestToNpcMutation.mutate(data)}
      />

      {/* Edit Level NPC Position Dialog */}
      <EditLevelNpcDialog
        open={editLevelNpcDialog.open}
        data={editLevelNpcDialog.data}
        npcs={npcsData?.npcs || []}
        onClose={() => setEditLevelNpcDialog({ open: false, data: null })}
        onSave={(id, data) => updateLevelNpcMutation.mutate({ id, data })}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteConfirmDialog?.open || false} onOpenChange={(open) => !open && setDeleteConfirmDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Delete</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{deleteConfirmDialog?.name}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirmDialog(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ==================== Dialog Components ====================

function LevelDialog({ open, mode, data, onClose, onSave }: {
  open: boolean;
  mode: 'create' | 'edit';
  data?: AdminLevel;
  onClose: () => void;
  onSave: (data: Partial<AdminLevel>) => void;
}) {
  const [form, setForm] = useState({ id: '', name: '', mapId: '', order: 1, description: '', xpReward: 100 });

  useEffect(() => {
    if (data && mode === 'edit') {
      setForm({
        id: data.id,
        name: data.name,
        mapId: data.mapId,
        order: data.order,
        description: data.description || '',
        xpReward: data.xpReward,
      });
    } else {
      setForm({ id: '', name: '', mapId: '', order: 1, description: '', xpReward: 100 });
    }
  }, [data, mode, open]);

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{mode === 'create' ? 'Create Level' : 'Edit Level'}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          {mode === 'create' && (
            <div>
              <Label>ID (optional)</Label>
              <Input value={form.id} onChange={(e) => setForm({ ...form, id: e.target.value })} placeholder="auto-generated if empty" />
            </div>
          )}
          <div>
            <Label>Name</Label>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <Label>Map ID</Label>
            <Input value={form.mapId} onChange={(e) => setForm({ ...form, mapId: e.target.value })} placeholder="lvl1, lvl2, etc." />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Order</Label>
              <Input type="number" value={form.order} onChange={(e) => setForm({ ...form, order: parseInt(e.target.value) || 1 })} />
            </div>
            <div>
              <Label>XP Reward</Label>
              <Input type="number" value={form.xpReward} onChange={(e) => setForm({ ...form, xpReward: parseInt(e.target.value) || 100 })} />
            </div>
          </div>
          <div>
            <Label>Description</Label>
            <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={() => onSave(form)}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function NpcDialog({ open, mode, data, onClose, onSave }: {
  open: boolean;
  mode: 'create' | 'edit';
  data?: AdminNpc;
  onClose: () => void;
  onSave: (data: Partial<AdminNpc>) => void;
}) {
  const [form, setForm] = useState({ id: '', name: '', sprite: '', description: '' });

  useEffect(() => {
    if (data && mode === 'edit') {
      setForm({
        id: data.id,
        name: data.name,
        sprite: data.sprite,
        description: data.description || '',
      });
    } else {
      setForm({ id: '', name: '', sprite: '', description: '' });
    }
  }, [data, mode, open]);

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{mode === 'create' ? 'Create NPC' : 'Edit NPC'}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          {mode === 'create' && (
            <div>
              <Label>ID (optional)</Label>
              <Input value={form.id} onChange={(e) => setForm({ ...form, id: e.target.value })} />
            </div>
          )}
          <div>
            <Label>Name</Label>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <Label>Sprite</Label>
            <Input value={form.sprite} onChange={(e) => setForm({ ...form, sprite: e.target.value })} placeholder="princess, dragon, hero" />
          </div>
          <div>
            <Label>Description</Label>
            <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={() => onSave(form)}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function QuestDialog({ open, mode, data, categories, onClose, onSave }: {
  open: boolean;
  mode: 'create' | 'edit';
  data?: AdminQuest;
  categories: Array<{ id: string; name: string }>;
  onClose: () => void;
  onSave: (data: Partial<AdminQuest>) => void;
}) {
  const [form, setForm] = useState({
    id: '', name: '', description: '', starterCode: '', functionName: '',
    timeLimitMs: 2000, memoryLimitMb: 256, xpReward: 100, difficulty: 'beginner', skillCategoryId: ''
  });

  useEffect(() => {
    if (data && mode === 'edit') {
      setForm({
        id: data.id,
        name: data.name,
        description: data.description,
        starterCode: data.starterCode || '',
        functionName: data.functionName,
        timeLimitMs: data.timeLimitMs,
        memoryLimitMb: data.memoryLimitMb,
        xpReward: data.xpReward,
        difficulty: data.difficulty,
        skillCategoryId: data.skillCategoryId || '',
      });
    } else {
      setForm({
        id: '', name: '', description: '', starterCode: '', functionName: '',
        timeLimitMs: 2000, memoryLimitMb: 256, xpReward: 100, difficulty: 'beginner', skillCategoryId: ''
      });
    }
  }, [data, mode, open]);

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{mode === 'create' ? 'Create Quest' : 'Edit Quest'}</DialogTitle>
        </DialogHeader>
        <ScrollArea className="max-h-[70vh]">
          <div className="space-y-4 pr-4">
            {mode === 'create' && (
              <div>
                <Label>ID (optional)</Label>
                <Input value={form.id} onChange={(e) => setForm({ ...form, id: e.target.value })} />
              </div>
            )}
            <div>
              <Label>Name</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <Label>Description</Label>
              <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div>
              <Label>Function Name</Label>
              <Input value={form.functionName} onChange={(e) => setForm({ ...form, functionName: e.target.value })} />
            </div>
            <div>
              <Label>Starter Code</Label>
              <textarea
                value={form.starterCode}
                onChange={(e) => setForm({ ...form, starterCode: e.target.value })}
                className="w-full h-32 bg-background/50 border border-border rounded p-2 font-mono text-sm"
              />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>XP Reward</Label>
                <Input type="number" value={form.xpReward} onChange={(e) => setForm({ ...form, xpReward: parseInt(e.target.value) || 100 })} />
              </div>
              <div>
                <Label>Time Limit (ms)</Label>
                <Input type="number" value={form.timeLimitMs} onChange={(e) => setForm({ ...form, timeLimitMs: parseInt(e.target.value) || 2000 })} />
              </div>
              <div>
                <Label>Memory (MB)</Label>
                <Input type="number" value={form.memoryLimitMb} onChange={(e) => setForm({ ...form, memoryLimitMb: parseInt(e.target.value) || 256 })} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Difficulty</Label>
                <select value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })} className="w-full bg-background/50 border border-border rounded p-2">
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>
              <div>
                <Label>Skill Category</Label>
                <select value={form.skillCategoryId} onChange={(e) => setForm({ ...form, skillCategoryId: e.target.value })} className="w-full bg-background/50 border border-border rounded p-2">
                  <option value="">None</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </ScrollArea>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={() => onSave(form)}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function CinematicDialog({ open, mode, data, levels, onClose, onSave }: {
  open: boolean;
  mode: 'create' | 'edit';
  data?: AdminCinematic;
  levels: AdminTreeLevel[];
  onClose: () => void;
  onSave: (data: Partial<AdminCinematic>) => void;
}) {
  const [form, setForm] = useState({
    id: '', name: '', description: '', triggerType: 'manual', triggerLevelId: '', displayOrder: 0, scriptJson: '[]'
  });

  useEffect(() => {
    if (data && mode === 'edit') {
      setForm({
        id: data.id,
        name: data.name,
        description: data.description || '',
        triggerType: data.triggerType,
        triggerLevelId: data.triggerLevelId || '',
        displayOrder: data.displayOrder,
        scriptJson: JSON.stringify(data.scriptJson, null, 2),
      });
    } else {
      setForm({ id: '', name: '', description: '', triggerType: 'manual', triggerLevelId: '', displayOrder: 0, scriptJson: '[]' });
    }
  }, [data, mode, open]);

  const handleSave = () => {
    try {
      const scriptJson = JSON.parse(form.scriptJson);
      onSave({ ...form, scriptJson, triggerLevelId: form.triggerLevelId || null });
    } catch {
      alert('Invalid JSON in script');
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{mode === 'create' ? 'Create Cinematic' : 'Edit Cinematic'}</DialogTitle>
        </DialogHeader>
        <ScrollArea className="max-h-[70vh]">
          <div className="space-y-4 pr-4">
            {mode === 'create' && (
              <div>
                <Label>ID (optional)</Label>
                <Input value={form.id} onChange={(e) => setForm({ ...form, id: e.target.value })} />
              </div>
            )}
            <div>
              <Label>Name</Label>
              <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <Label>Description</Label>
              <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Trigger Type</Label>
                <select value={form.triggerType} onChange={(e) => setForm({ ...form, triggerType: e.target.value })} className="w-full bg-background/50 border border-border rounded p-2">
                  <option value="manual">Manual</option>
                  <option value="first_login">First Login</option>
                  <option value="level_enter">Level Enter</option>
                </select>
              </div>
              <div>
                <Label>Display Order</Label>
                <Input type="number" value={form.displayOrder} onChange={(e) => setForm({ ...form, displayOrder: parseInt(e.target.value) || 0 })} />
              </div>
            </div>
            {form.triggerType === 'level_enter' && (
              <div>
                <Label>Trigger Level</Label>
                <select value={form.triggerLevelId} onChange={(e) => setForm({ ...form, triggerLevelId: e.target.value })} className="w-full bg-background/50 border border-border rounded p-2">
                  <option value="">Select Level</option>
                  {levels.map((level) => (
                    <option key={level.id} value={level.id}>Level {level.order}: {level.name}</option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <Label>Script JSON</Label>
              <textarea
                value={form.scriptJson}
                onChange={(e) => setForm({ ...form, scriptJson: e.target.value })}
                className="w-full h-48 bg-background/50 border border-border rounded p-2 font-mono text-sm"
                placeholder='[{"speaker": "princess", "emotion": "hello", "position": "left", "text": "..."}]'
              />
            </div>
          </div>
        </ScrollArea>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSave}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function AddNpcToLevelDialog({ open, levelId, npcs, onClose, onSave }: {
  open: boolean;
  levelId: string | null;
  npcs: AdminNpc[];
  onClose: () => void;
  onSave: (data: { levelId: string; npcId: string; positionX: number; positionY: number }) => void;
}) {
  const [form, setForm] = useState({ npcId: '', positionX: 500, positionY: 500 });

  useEffect(() => {
    setForm({ npcId: '', positionX: 500, positionY: 500 });
  }, [open]);

  if (!levelId) return null;

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add NPC to Level</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label>NPC</Label>
            <select value={form.npcId} onChange={(e) => setForm({ ...form, npcId: e.target.value })} className="w-full bg-background/50 border border-border rounded p-2">
              <option value="">Select NPC</option>
              {npcs.map((npc) => (
                <option key={npc.id} value={npc.id}>{npc.name} ({npc.sprite})</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Position X</Label>
              <Input type="number" value={form.positionX} onChange={(e) => setForm({ ...form, positionX: parseInt(e.target.value) || 0 })} />
            </div>
            <div>
              <Label>Position Y</Label>
              <Input type="number" value={form.positionY} onChange={(e) => setForm({ ...form, positionY: parseInt(e.target.value) || 0 })} />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={() => form.npcId && onSave({ levelId, ...form })} disabled={!form.npcId}>Add</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function AddQuestToNpcDialog({ open, levelNpcId, quests, onClose, onSave }: {
  open: boolean;
  levelNpcId: string | null;
  quests: AdminQuest[];
  onClose: () => void;
  onSave: (data: { levelNpcId: string; questId: string; order: number }) => void;
}) {
  const [form, setForm] = useState({ questId: '', order: 0 });

  useEffect(() => {
    setForm({ questId: '', order: 0 });
  }, [open]);

  if (!levelNpcId) return null;

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Assign Quest to NPC</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label>Quest</Label>
            <select value={form.questId} onChange={(e) => setForm({ ...form, questId: e.target.value })} className="w-full bg-background/50 border border-border rounded p-2">
              <option value="">Select Quest</option>
              {quests.map((quest) => (
                <option key={quest.id} value={quest.id}>{quest.name}</option>
              ))}
            </select>
          </div>
          <div>
            <Label>Order</Label>
            <Input type="number" value={form.order} onChange={(e) => setForm({ ...form, order: parseInt(e.target.value) || 0 })} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={() => form.questId && onSave({ levelNpcId, ...form })} disabled={!form.questId}>Assign</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function EditLevelNpcDialog({ open, data, npcs, onClose, onSave }: {
  open: boolean;
  data: AdminLevelNpc | null;
  npcs: AdminNpc[];
  onClose: () => void;
  onSave: (id: string, data: { positionX?: number; positionY?: number; npcId?: string }) => void;
}) {
  const [form, setForm] = useState({ positionX: 500, positionY: 500, npcId: '' });

  useEffect(() => {
    if (data) {
      setForm({
        positionX: data.positionX,
        positionY: data.positionY,
        npcId: data.npcId,
      });
    }
  }, [data, open]);

  if (!data) return null;

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit NPC Position</DialogTitle>
          <DialogDescription>
            Editing position for: {data.npcName}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label>NPC</Label>
            <select value={form.npcId} onChange={(e) => setForm({ ...form, npcId: e.target.value })} className="w-full bg-background/50 border border-border rounded p-2">
              {npcs.map((npc) => (
                <option key={npc.id} value={npc.id}>{npc.name} ({npc.sprite})</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Position X</Label>
              <Input
                type="number"
                value={form.positionX}
                onChange={(e) => setForm({ ...form, positionX: parseInt(e.target.value) || 0 })}
              />
            </div>
            <div>
              <Label>Position Y</Label>
              <Input
                type="number"
                value={form.positionY}
                onChange={(e) => setForm({ ...form, positionY: parseInt(e.target.value) || 0 })}
              />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={() => onSave(data.id, form)}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
