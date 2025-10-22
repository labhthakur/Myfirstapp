import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  FileAudio,
  Video,
  FileText,
  Calendar,
  Clock,
  Download,
  Sparkles,
  ArrowLeft,
  Loader2,
  CheckCircle2,
  List,
} from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Note } from "@shared/schema";
import { Link } from "wouter";

export default function NoteDetail() {
  const [, params] = useRoute("/notes/:id");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const noteId = params?.id;

  const { data: note, isLoading } = useQuery<Note>({
    queryKey: ["/api/notes", noteId],
    enabled: !!noteId,
  });

  const generateSummaryMutation = useMutation({
    mutationFn: async (noteId: string) => {
      return await apiRequest("POST", `/api/notes/${noteId}/summarize`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notes", noteId] });
      toast({
        title: "Summary Generated",
        description: "AI summary has been created successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Failed to Generate Summary",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const exportMutation = useMutation({
    mutationFn: async ({ noteId, format }: { noteId: string; format: string }) => {
      const response = await fetch(`/api/notes/${noteId}/export?format=${format}`);
      if (!response.ok) throw new Error("Export failed");
      return response.blob();
    },
    onSuccess: (blob, variables) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${note?.title || 'note'}.${variables.format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast({
        title: "Export Complete",
        description: `Note exported as ${variables.format.toUpperCase()}`,
      });
    },
    onError: (error) => {
      toast({
        title: "Export Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-10" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <Skeleton className="h-6 w-32" />
              </CardHeader>
              <CardContent className="space-y-3">
                {[...Array(8)].map((_, i) => (
                  <Skeleton key={i} className="h-4 w-full" />
                ))}
              </CardContent>
            </Card>
          </div>
          <div>
            <Card>
              <CardHeader>
                <Skeleton className="h-6 w-32" />
              </CardHeader>
              <CardContent className="space-y-3">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-4 w-full" />
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  if (!note) {
    return (
      <Card className="border-dashed">
        <CardContent className="text-center py-12">
          <div className="flex justify-center mb-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
              <FileText className="h-8 w-8 text-muted-foreground" />
            </div>
          </div>
          <h3 className="text-xl font-semibold mb-2">Note not found</h3>
          <p className="text-muted-foreground mb-6">
            This note doesn't exist or has been deleted
          </p>
          <Link href="/notes" data-testid="link-back-to-notes-not-found">
            <Button>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Notes
            </Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  const getSourceIcon = (sourceType: string) => {
    switch (sourceType) {
      case 'audio':
        return FileAudio;
      case 'youtube':
        return Video;
      case 'text':
        return FileText;
      default:
        return FileText;
    }
  };

  const SourceIcon = getSourceIcon(note.sourceType);

  const formatDuration = (seconds: number | null | undefined) => {
    if (!seconds) return null;
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-4 flex-1">
          <Link href="/notes" data-testid="link-back-to-notes">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div className="space-y-3 flex-1">
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex h-12 w-12 items-center justify-center rounded-md bg-primary/10">
                <SourceIcon className="h-6 w-6 text-primary" />
              </div>
              <h1 className="text-3xl font-bold tracking-tight" data-testid="text-note-title">
                {note.title}
              </h1>
            </div>
            <div className="flex items-center gap-4 flex-wrap text-sm text-muted-foreground">
              <div className="flex items-center gap-2" data-testid="text-note-date">
                <Calendar className="h-4 w-4" />
                {new Date(note.createdAt).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </div>
              {note.duration && (
                <div className="flex items-center gap-2" data-testid="text-note-duration">
                  <Clock className="h-4 w-4" />
                  {formatDuration(note.duration)}
                </div>
              )}
              <Badge variant="secondary" data-testid="badge-note-source-type">
                {note.sourceType === 'audio' && 'Audio File'}
                {note.sourceType === 'youtube' && 'YouTube Video'}
                {note.sourceType === 'text' && 'Text Input'}
              </Badge>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => exportMutation.mutate({ noteId: note.id, format: 'txt' })}
            disabled={exportMutation.isPending}
            data-testid="button-export-txt"
          >
            <Download className="mr-2 h-4 w-4" />
            Export TXT
          </Button>
          <Button
            variant="outline"
            onClick={() => exportMutation.mutate({ noteId: note.id, format: 'pdf' })}
            disabled={exportMutation.isPending}
            data-testid="button-export-pdf"
          >
            <Download className="mr-2 h-4 w-4" />
            Export PDF
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Transcript */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Transcript
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="prose prose-sm max-w-none dark:prose-invert">
                <p className="whitespace-pre-wrap leading-relaxed" data-testid="text-transcript">
                  {note.transcript}
                </p>
              </div>
            </CardContent>
          </Card>

          {note.sourceUrl && note.sourceType === 'youtube' && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Video className="h-5 w-5" />
                  Source
                </CardTitle>
              </CardHeader>
              <CardContent>
                <a
                  href={note.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-primary hover:underline"
                  data-testid="link-youtube-source"
                >
                  {note.sourceUrl}
                </a>
              </CardContent>
            </Card>
          )}
        </div>

        {/* AI Summary Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                AI Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {note.summary ? (
                <>
                  <div className="space-y-2">
                    <h4 className="font-semibold text-sm">Summary</h4>
                    <p className="text-sm text-muted-foreground leading-relaxed" data-testid="text-summary">
                      {note.summary}
                    </p>
                  </div>

                  {note.keyPoints && note.keyPoints.length > 0 && (
                    <>
                      <Separator />
                      <div className="space-y-2">
                        <h4 className="font-semibold text-sm flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4" />
                          Key Points
                        </h4>
                        <ul className="space-y-2">
                          {note.keyPoints.map((point, index) => (
                            <li key={index} className="text-sm text-muted-foreground flex gap-2" data-testid={`text-key-point-${index}`}>
                              <span className="text-primary mt-0.5">•</span>
                              <span className="flex-1">{point}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </>
                  )}

                  {note.actionItems && note.actionItems.length > 0 && (
                    <>
                      <Separator />
                      <div className="space-y-2">
                        <h4 className="font-semibold text-sm flex items-center gap-2">
                          <List className="h-4 w-4" />
                          Action Items
                        </h4>
                        <ul className="space-y-2">
                          {note.actionItems.map((item, index) => (
                            <li key={index} className="text-sm text-muted-foreground flex gap-2" data-testid={`text-action-item-${index}`}>
                              <span className="text-primary mt-0.5">→</span>
                              <span className="flex-1">{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </>
                  )}
                </>
              ) : (
                <div className="text-center py-8 space-y-4">
                  <div className="flex justify-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                      <Sparkles className="h-6 w-6 text-muted-foreground" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm font-medium">No summary yet</p>
                    <p className="text-xs text-muted-foreground">
                      Generate an AI-powered summary with key points and action items
                    </p>
                  </div>
                  <Button
                    onClick={() => generateSummaryMutation.mutate(note.id)}
                    disabled={generateSummaryMutation.isPending}
                    data-testid="button-generate-summary"
                  >
                    {generateSummaryMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Sparkles className="mr-2 h-4 w-4" />
                        Generate Summary
                      </>
                    )}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
