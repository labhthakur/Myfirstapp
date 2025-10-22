import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileAudio, Video, FileText, ArrowRight, Sparkles } from "lucide-react";
import { Link } from "wouter";
import type { Note } from "@shared/schema";

export default function Dashboard() {
  const { data: notes, isLoading } = useQuery<Note[]>({
    queryKey: ["/api/notes"],
  });

  const recentNotes = notes?.slice(0, 3) || [];
  const totalNotes = notes?.length || 0;
  const totalDuration = notes?.reduce((acc, note) => acc + (note.duration || 0), 0) || 0;
  const totalMinutes = Math.floor(totalDuration / 60);

  return (
    <div className="flex flex-col gap-8">
      {/* Hero Section */}
      <div className="space-y-2">
        <h1 className="text-4xl font-bold tracking-tight">Welcome to Meronote</h1>
        <p className="text-lg text-muted-foreground">
          Transform audio and video into intelligent, searchable notes
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Notes</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-notes">{totalNotes}</div>
            <p className="text-xs text-muted-foreground">
              Transcribed documents
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Minutes Transcribed</CardTitle>
            <FileAudio className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-minutes">{totalMinutes}</div>
            <p className="text-xs text-muted-foreground">
              Total audio processed
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">AI Summaries</CardTitle>
            <Sparkles className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-summaries">
              {notes?.filter(n => n.summary).length || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Generated insights
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="space-y-4">
        <h2 className="text-2xl font-semibold">Quick Actions</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <Link href="/upload?type=audio" data-testid="link-quick-action-audio">
            <Card className="hover-elevate cursor-pointer transition-all">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-md bg-primary/10">
                    <FileAudio className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <CardTitle>Transcribe Audio</CardTitle>
                    <CardDescription>Upload MP3, WAV, or M4A files</CardDescription>
                  </div>
                </div>
              </CardHeader>
            </Card>
          </Link>

          <Link href="/upload?type=youtube" data-testid="link-quick-action-youtube">
            <Card className="hover-elevate cursor-pointer transition-all">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-md bg-primary/10">
                    <Video className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <CardTitle>YouTube Video</CardTitle>
                    <CardDescription>Transcribe any YouTube video</CardDescription>
                  </div>
                </div>
              </CardHeader>
            </Card>
          </Link>
        </div>
      </div>

      {/* Recent Notes */}
      {recentNotes.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold">Recent Notes</h2>
            <Link href="/notes" data-testid="link-view-all-notes">
              <Button variant="ghost" size="sm">
                View All
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
          <div className="grid gap-4">
            {recentNotes.map((note) => (
              <Link key={note.id} href={`/notes/${note.id}`} data-testid={`link-recent-note-${note.id}`}>
                <Card className="hover-elevate cursor-pointer transition-all">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 space-y-1">
                        <CardTitle className="line-clamp-1">{note.title}</CardTitle>
                        <CardDescription className="line-clamp-2">
                          {note.transcript.substring(0, 150)}...
                        </CardDescription>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        {note.sourceType === 'audio' && <FileAudio className="h-4 w-4" />}
                        {note.sourceType === 'youtube' && <Video className="h-4 w-4" />}
                        {note.sourceType === 'text' && <FileText className="h-4 w-4" />}
                        <span>{new Date(note.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {totalNotes === 0 && !isLoading && (
        <Card className="border-dashed">
          <CardHeader className="text-center py-12">
            <div className="flex justify-center mb-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                <Sparkles className="h-8 w-8 text-muted-foreground" />
              </div>
            </div>
            <CardTitle className="text-2xl">Start Your First Transcription</CardTitle>
            <CardDescription className="text-base max-w-md mx-auto mt-2">
              Upload an audio file or paste a YouTube URL to create your first AI-powered note
            </CardDescription>
            <div className="flex gap-3 justify-center mt-6">
              <Link href="/upload?type=audio" data-testid="link-upload-audio-empty">
                <Button>
                  <FileAudio className="mr-2 h-4 w-4" />
                  Upload Audio
                </Button>
              </Link>
              <Link href="/upload?type=youtube" data-testid="link-transcribe-youtube-empty">
                <Button variant="outline">
                  <Video className="mr-2 h-4 w-4" />
                  Transcribe YouTube
                </Button>
              </Link>
            </div>
          </CardHeader>
        </Card>
      )}
    </div>
  );
}
