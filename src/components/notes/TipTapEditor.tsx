import React, { useEffect, useState, useCallback } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import * as Y from 'yjs';
import Collaboration from '@tiptap/extension-collaboration';
import CollaborationCaret from '@tiptap/extension-collaboration-caret';
import { FirestoreProvider } from '../../lib/yjs-firestore-provider';
import { BubbleMenu, FloatingMenu } from '@tiptap/react/menus';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import Underline from '@tiptap/extension-underline';
import Highlight from '@tiptap/extension-highlight';
import { TextStyle } from '@tiptap/extension-text-style';
import Color from '@tiptap/extension-color';
import TextAlign from '@tiptap/extension-text-align';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import { Table } from '@tiptap/extension-table';
import { TableRow } from '@tiptap/extension-table-row';
import { TableCell } from '@tiptap/extension-table-cell';
import { TableHeader } from '@tiptap/extension-table-header';
import { Youtube } from '@tiptap/extension-youtube';
import { CharacterCount } from '@tiptap/extension-character-count';
import Mention from '@tiptap/extension-mention';
import { CommentMark } from './CommentMark';

import {
  Bold, Italic, Underline as UnderlineIcon, Strikethrough,
  Highlighter, AlignLeft, AlignCenter, AlignRight, AlignJustify,
  List, ListOrdered, CheckSquare, Quote, Code, Heading1, Heading2,
  Heading3, Image as ImageIcon, Link as LinkIcon, Table as TableIcon,
  Wand2, Sparkles, MessageSquare, Bot,
  Mic,
  MicOff,
  ChevronDown
} from 'lucide-react';
import { Button } from '../ui/button';
import { cn } from '../../lib/utils';
import { useAuth } from '../../contexts/AuthContext';
import { toast } from 'sonner';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "../../components/ui/dropdown-menu";


interface TipTapEditorProps {
  provider: FirestoreProvider | null;
  currentUser: any;
  content: string;
  onChange: (content: string) => void;
  isFullView?: boolean;
  isFocusMode?: boolean;
}

const MenuBar = ({ editor, isFullView }: { editor: any, isFullView?: boolean }) => {
  if (!editor) return null;
  // If in Focus mode (which we'll implement later, or if full view hides it, we can conditionally render it).
  // For now, let's just make it sticky and nice.
  return (
    <div className="flex flex-wrap items-center gap-1 p-2 bg-gray-50/80 backdrop-blur-sm dark:bg-gray-800/80 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-20 rounded-t-xl transition-all">
      <Button variant="ghost" size="icon" onClick={() => editor.chain().focus().toggleBold().run()} className={cn("h-8 w-8 text-gray-600 dark:text-gray-300", editor.isActive('bold') && "bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-50")}>
        <Bold className="h-4 w-4" />
      </Button>
      <Button variant="ghost" size="icon" onClick={() => editor.chain().focus().toggleItalic().run()} className={cn("h-8 w-8 text-gray-600 dark:text-gray-300", editor.isActive('italic') && "bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-50")}>
        <Italic className="h-4 w-4" />
      </Button>
      <Button variant="ghost" size="icon" onClick={() => editor.chain().focus().toggleUnderline().run()} className={cn("h-8 w-8 text-gray-600 dark:text-gray-300", editor.isActive('underline') && "bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-50")}>
        <UnderlineIcon className="h-4 w-4" />
      </Button>
      <Button variant="ghost" size="icon" onClick={() => editor.chain().focus().toggleStrike().run()} className={cn("h-8 w-8 text-gray-600 dark:text-gray-300", editor.isActive('strike') && "bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-50")}>
        <Strikethrough className="h-4 w-4" />
      </Button>
      <Button variant="ghost" size="icon" onClick={() => editor.chain().focus().toggleHighlight().run()} className={cn("h-8 w-8 text-gray-600 dark:text-gray-300", editor.isActive('highlight') && "bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-50")}>
        <Highlighter className="h-4 w-4" />
      </Button>

      <div className="w-px h-4 bg-gray-300 dark:bg-gray-600 mx-1" />

      <Button variant="ghost" size="icon" onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} className={cn("h-8 w-8 font-bold text-gray-600 dark:text-gray-300", editor.isActive('heading', { level: 1 }) && "bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-50")}>
        H1
      </Button>
      <Button variant="ghost" size="icon" onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} className={cn("h-8 w-8 font-bold text-gray-600 dark:text-gray-300", editor.isActive('heading', { level: 2 }) && "bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-50")}>
        H2
      </Button>
      <Button variant="ghost" size="icon" onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} className={cn("h-8 w-8 font-bold text-gray-600 dark:text-gray-300", editor.isActive('heading', { level: 3 }) && "bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-50")}>
        H3
      </Button>

      <div className="w-px h-4 bg-gray-300 dark:bg-gray-600 mx-1" />

      <Button variant="ghost" size="icon" onClick={() => editor.chain().focus().toggleBulletList().run()} className={cn("h-8 w-8 text-gray-600 dark:text-gray-300", editor.isActive('bulletList') && "bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-50")}>
        <List className="h-4 w-4" />
      </Button>
      <Button variant="ghost" size="icon" onClick={() => editor.chain().focus().toggleOrderedList().run()} className={cn("h-8 w-8 text-gray-600 dark:text-gray-300", editor.isActive('orderedList') && "bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-50")}>
        <ListOrdered className="h-4 w-4" />
      </Button>
      <Button variant="ghost" size="icon" onClick={() => editor.chain().focus().toggleTaskList().run()} className={cn("h-8 w-8 text-gray-600 dark:text-gray-300", editor.isActive('taskList') && "bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-50")}>
        <CheckSquare className="h-4 w-4" />
      </Button>
      <Button variant="ghost" size="icon" onClick={() => editor.chain().focus().toggleBlockquote().run()} className={cn("h-8 w-8 text-gray-600 dark:text-gray-300", editor.isActive('blockquote') && "bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-gray-50")}>
        <Quote className="h-4 w-4" />
      </Button>

      <div className="w-px h-4 bg-gray-300 dark:bg-gray-600 mx-1" />
      
      <Button variant="ghost" size="icon" onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()} className="h-8 w-8 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-50">
        <TableIcon className="h-4 w-4" />
      </Button>
    </div>
  );
};

export function TipTapEditor({ content, onChange, isFullView, isFocusMode, onEditorReady, provider, currentUser }: TipTapEditorProps & { onEditorReady?: (editor: any) => void }) {
  const [isAiLoading, setIsAiLoading] = useState(false);

  const [isListening, setIsListening] = useState(false);
  
  const toggleVoiceDictation = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }
    
    if (isListening) {
      setIsListening(false);
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = (e: any) => {
      console.error(e);
      setIsListening(false);
    };
    
    recognition.onresult = (event: any) => {
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript + ' ';
        }
      }
      if (finalTranscript) {
        editor?.chain().focus().insertContent(finalTranscript).run();
      }
    };
    
    recognition.start();
  };

  const [isReady, setIsReady] = useState(false);

  const editor = useEditor({
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    extensions: [
      StarterKit.configure({
        // @ts-ignore
        history: false, // Required for collaboration
      }),
      Placeholder.configure({ placeholder: 'Type "/" for commands, or start writing...' }),
      TaskList,
      TaskItem.configure({ nested: true }),
      Underline,
      Highlight.configure({ multicolor: true }),
      TextStyle,
      Color,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Link.configure({ openOnClick: false }),
      Image,
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
      Youtube,
      CharacterCount,
      CommentMark,
      Mention.configure({
        HTMLAttributes: {
          class: 'bg-primary-100 text-primary-800 dark:bg-primary-900/30 dark:text-primary-300 px-1 rounded-sm font-medium',
        },
        suggestion: {
          items: ({ query }) => {
            return ['Alice', 'Bob', 'Charlie', 'Dave', 'Eve'].filter(item => item.toLowerCase().startsWith(query.toLowerCase())).slice(0, 5)
          },
        }
      }),
      ...(provider ? [
        Collaboration.configure({
          document: provider.ydoc,
        }),
        CollaborationCaret.configure({
          provider: provider,
          user: {
            name: currentUser?.name || 'Anonymous',
            color: provider.awareness.getLocalState()?.user?.color || '#f59e0b',
          }
        })
      ] : [])
    ],
    // Don't set initial content, let Yjs handle it. If Yjs doc is empty and we have content, we could initialize it, but Yjs sync will pull it.
    onCreate: ({ editor }) => {
       setIsReady(true);
       if (editor.isEmpty && content) {
           editor.commands.setContent(content);
       }
    },
    editorProps: {
      attributes: {
        class: cn(
          'prose dark:prose-invert prose-sm sm:prose-base focus:outline-none min-h-[500px] p-6 sm:p-10 transition-all duration-300',
          isFullView ? 'lg:prose-lg max-w-[850px] mx-auto min-h-[80vh]' : 'max-w-none'
        ),
      },
    },
  }, [provider]);

  

  
  
  
  const handleAiAction = async (promptType: string) => {
    if (!editor) return;
    const { from, to } = editor.state.selection;
    const text = editor.state.doc.textBetween(from, to, ' ');
    
    // For 'continue', we might not need text selected, but for others we do.
    if (!text && promptType !== 'continue') {
      toast.error('Please select some text first.');
      return;
    }

    setIsAiLoading(true);
    let loadingToastId = toast.loading('Generating...', {
      description: 'AI is thinking...'
    });

    try {
      let prompt = `Improve this text to increase clarity: ${text}`;
      
      switch(promptType) {
        // Writing
        case 'rewrite': prompt = `Rewrite this text to be clearer and more engaging, return only the rewritten text: ${text}`; break;
        case 'expand': prompt = `Expand on this text with more details and context, return only the expanded text: ${text}`; break;
        case 'shorten': prompt = `Make this text shorter and more concise while preserving meaning, return only the short text: ${text}`; break;
        case 'simplify': prompt = `Simplify this text so it is easy to understand for a general audience, return only the simplified text: ${text}`; break;
        case 'professional': prompt = `Rewrite this in a highly professional business tone, return only the text: ${text}`; break;
        case 'friendly': prompt = `Rewrite this in a warm, friendly tone, return only the text: ${text}`; break;
        case 'persuasive': prompt = `Rewrite this in a highly persuasive tone, return only the text: ${text}`; break;
        case 'concise': prompt = `Make this text extremely concise, removing all fluff, return only the concise text: ${text}`; break;
        case 'continue': prompt = `Continue writing the following text logically. Only return the new continuation text, do not repeat the original: ${text || 'The'}`; break;
        
        // Grammar
        case 'fix': prompt = `Fix all grammar, spelling, and punctuation errors for this text, return only the fixed text: ${text}`; break;
        case 'clarity': prompt = `Improve the clarity of this text so it is unambiguous, return only the improved text: ${text}`; break;
        case 'readability': prompt = `Improve the readability of this text, making it flow better, return only the improved text: ${text}`; break;
        case 'flow': prompt = `Improve the flow of this text, ensuring smooth transitions, return only the improved text: ${text}`; break;
        case 'tone': prompt = `Improve the tone of this text to be more appropriate and consistent, return only the improved text: ${text}`; break;

        // Formatting
        case 'bullet-list': prompt = `Convert this text into a well-structured bulleted list, return only the markdown list: ${text}`; break;
        case 'numbered-list': prompt = `Convert this text into a well-structured numbered list, return only the markdown list: ${text}`; break;
        case 'checklist': prompt = `Convert this text into a task checklist (using markdown tasks - [ ] format), return only the markdown checklist: ${text}`; break;
        case 'table': prompt = `Convert this text into a markdown table, return only the markdown table: ${text}`; break;
        case 'headings': prompt = `Add appropriate markdown headings to this text to structure it, return only the formatted text: ${text}`; break;

        // Summarization
        case 'summarize': prompt = `Summarize this text in 1-2 bullet points, return only the summary: ${text}`; break;
        case 'executive-summary': prompt = `Provide an executive summary of this text, return only the summary: ${text}`; break;
        case 'key-takeaways': prompt = `Extract the key takeaways from this text as a list, return only the takeaways: ${text}`; break;
        case 'action-items': prompt = `Extract any action items from this text as a list, return only the action items: ${text}`; break;

        // Marketing
        case 'cta': prompt = `Create a strong Call to Action (CTA) based on this text, return only the CTA: ${text}`; break;
        case 'sales-copy': prompt = `Convert this text into compelling sales copy, return only the sales copy: ${text}`; break;
        case 'marketing-copy': prompt = `Convert this text into engaging marketing copy, return only the marketing copy: ${text}`; break;
        case 'linkedin': prompt = `Convert this text into a catchy LinkedIn post, return only the post: ${text}`; break;
        case 'email': prompt = `Convert this text into a professional email draft, return only the email: ${text}`; break;
        case 'whatsapp': prompt = `Convert this text into a concise WhatsApp message, return only the message: ${text}`; break;
        case 'social-caption': prompt = `Convert this text into an engaging social media caption, return only the caption: ${text}`; break;

        default:
          if (promptType.startsWith('translate-')) {
            const lang = promptType.split('-')[1];
            prompt = `Translate this text to ${lang}, return only the translated text: ${text}`;
          } else if (promptType === 'improve') {
             prompt = `Improve this text to increase clarity: ${text}`;
          }
      }

      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: prompt, 
          context: "You are an AI Writing Assistant. Respond ONLY with the generated text. Do not add conversational filler like 'Here is the rewritten text'.",
          stream: true
        })
      });

      if (!res.ok) throw new Error('Failed to communicate with AI');
      
      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      
      if (!reader) throw new Error('No readable stream');

      let currentTo = to;
      
      // Delete the original text if we are replacing it
      if (promptType !== 'continue') {
        editor.chain().focus().deleteRange({ from, to }).run();
        currentTo = from;
      } else {
        editor.chain().focus().insertContentAt(to, ' ').run();
        currentTo = to + 1;
      }

      let accumulated = "";
      let buffer = "";
      
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        buffer += decoder.decode(value, { stream: true });
        let boundary = buffer.indexOf('\n\n');
        
        while (boundary !== -1) {
          const line = buffer.slice(0, boundary).trim();
          buffer = buffer.slice(boundary + 2);
          
          if (line.startsWith('data: ')) {
            const dataStr = line.slice(6);
            if (dataStr === '[DONE]') {
               break;
            }
            try {
              const data = JSON.parse(dataStr);
              if (data.error) {
                throw new Error(data.error);
              }
              if (data.text) {
                accumulated += data.text;
                editor.chain().focus().insertContentAt(currentTo, data.text).run();
                currentTo += data.text.length;
              }
            } catch (e) {
              console.error('Failed to parse chunk:', e, dataStr);
            }
          }
          boundary = buffer.indexOf('\n\n');
        }
      }

      toast.success('Updated', { id: loadingToastId, description: 'AI action finished successfully.' });

    } catch (e: any) {
      console.error(e);
      toast.error('Unable to generate response.', { id: loadingToastId, description: 'Please try again.' });
    } finally {
      setIsAiLoading(false);
    }
  };



  if (!editor || !isReady) {
    return <div className="p-8 text-center text-gray-500 animate-pulse">Loading Editor...</div>;
  }

  return (
    <div className="flex flex-col h-full w-full bg-white dark:bg-[#111111] overflow-hidden relative transition-colors duration-300">
      {!isFocusMode && <MenuBar editor={editor} isFullView={isFullView} />}
      
      <BubbleMenu editor={editor} className="flex overflow-hidden rounded-lg border border-gray-200 bg-white shadow-xl dark:border-gray-700 dark:bg-gray-800 p-1 gap-1 items-center z-50">
        <div className="flex items-center gap-1 border-r border-gray-100 dark:border-gray-700 pr-1 mr-1">
          
          
          <Button variant="ghost" size="sm" onClick={() => handleAiAction('improve')} className="text-xs h-7 px-2 gap-1.5 font-medium hover:bg-purple-50 dark:hover:bg-purple-900/20 hover:text-purple-600 dark:hover:text-purple-400" disabled={isAiLoading}>
            <Sparkles className="w-3.5 h-3.5" /> Improve
          </Button>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="text-xs h-7 px-2 text-gray-500 hover:text-gray-900 dark:hover:text-gray-100" disabled={isAiLoading}>
                More <ChevronDown className="w-3 h-3 ml-1" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56 max-h-[60vh] overflow-y-auto">
              <DropdownMenuLabel className="text-[10px] uppercase text-gray-500 font-semibold tracking-wider">Writing</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => handleAiAction('rewrite')}>Rewrite</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleAiAction('expand')}>Expand</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleAiAction('shorten')}>Shorten</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleAiAction('simplify')}>Simplify</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleAiAction('professional')}>Make Professional</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleAiAction('friendly')}>Make Friendly</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleAiAction('persuasive')}>Make Persuasive</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleAiAction('concise')}>Make Concise</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleAiAction('continue')}>Continue Writing</DropdownMenuItem>
              <DropdownMenuSeparator />

              <DropdownMenuLabel className="text-[10px] uppercase text-gray-500 font-semibold tracking-wider">Grammar</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => handleAiAction('fix')}>Fix Grammar</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleAiAction('clarity')}>Improve Clarity</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleAiAction('readability')}>Improve Readability</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleAiAction('flow')}>Improve Flow</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleAiAction('tone')}>Improve Tone</DropdownMenuItem>
              <DropdownMenuSeparator />

              <DropdownMenuLabel className="text-[10px] uppercase text-gray-500 font-semibold tracking-wider">Formatting</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => handleAiAction('bullet-list')}>Convert to Bullet List</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleAiAction('numbered-list')}>Convert to Numbered List</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleAiAction('checklist')}>Convert to Checklist</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleAiAction('table')}>Convert to Table</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleAiAction('headings')}>Add Headings</DropdownMenuItem>
              <DropdownMenuSeparator />

              <DropdownMenuLabel className="text-[10px] uppercase text-gray-500 font-semibold tracking-wider">Summarization</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => handleAiAction('summarize')}>Summarize</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleAiAction('executive-summary')}>Executive Summary</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleAiAction('key-takeaways')}>Key Takeaways</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleAiAction('action-items')}>Action Items</DropdownMenuItem>
              <DropdownMenuSeparator />

              <DropdownMenuLabel className="text-[10px] uppercase text-gray-500 font-semibold tracking-wider">Marketing</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => handleAiAction('cta')}>Strong CTA</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleAiAction('sales-copy')}>Sales Copy</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleAiAction('marketing-copy')}>Marketing Copy</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleAiAction('linkedin')}>LinkedIn Post</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleAiAction('email')}>Email Draft</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleAiAction('whatsapp')}>WhatsApp Message</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleAiAction('social-caption')}>Social Caption</DropdownMenuItem>
              <DropdownMenuSeparator />

              <DropdownMenuLabel className="text-[10px] uppercase text-gray-500 font-semibold tracking-wider">Translation</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => handleAiAction('translate-Hindi')}>Hindi</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleAiAction('translate-English')}>English</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleAiAction('translate-Spanish')}>Spanish</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleAiAction('translate-French')}>French</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleAiAction('translate-German')}>German</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>



        </div>
        <Button variant="ghost" size="icon" onClick={() => editor.chain().focus().toggleBold().run()} className={cn("h-7 w-7", editor.isActive('bold') && "bg-gray-100 dark:bg-gray-700")}>
          <Bold className="h-3.5 w-3.5" />
        </Button>
        <Button variant="ghost" size="icon" onClick={() => editor.chain().focus().toggleItalic().run()} className={cn("h-7 w-7", editor.isActive('italic') && "bg-gray-100 dark:bg-gray-700")}>
          <Italic className="h-3.5 w-3.5" />
        </Button>
      </BubbleMenu>

      <FloatingMenu editor={editor} className="flex gap-1 bg-white dark:bg-gray-800 shadow-lg border border-gray-200 dark:border-gray-700 rounded-lg p-1 z-40 ml-[-4rem]">
        <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-gray-900 dark:hover:text-gray-100" onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}>
          <Heading1 className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-gray-900 dark:hover:text-gray-100" onClick={() => editor.chain().focus().toggleBulletList().run()}>
          <List className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-gray-900 dark:hover:text-gray-100" onClick={() => editor.chain().focus().toggleTaskList().run()}>
          <CheckSquare className="h-4 w-4" />
        </Button>
      </FloatingMenu>

      <div className="flex-1 overflow-y-auto w-full relative group">
        <EditorContent editor={editor} className="h-full w-full" />
      </div>
      
      {!isFocusMode && (
      <div className="border-t border-gray-100 dark:border-gray-800/50 p-2 text-xs text-gray-400 flex justify-between items-center bg-gray-50/50 dark:bg-[#111111]">
        <div className="flex items-center gap-4">
          <span>{editor.storage.characterCount.words()} words</span>
          <span>{editor.storage.characterCount.characters()} chars</span>
        </div>
        
        <div className="flex items-center gap-2">
           <Button variant="ghost" size="icon" onClick={toggleVoiceDictation} className={cn("h-6 w-6 text-gray-500 hover:text-gray-900 dark:hover:text-gray-100", isListening && "text-red-500 hover:text-red-600 bg-red-50 dark:bg-red-900/20")} title="Voice Dictation">
             {isListening ? <MicOff className="w-3.5 h-3.5 animate-pulse" /> : <Mic className="w-3.5 h-3.5" />}
           </Button>
           <Bot className="w-3.5 h-3.5 text-primary-500" />
           <span className="text-primary-600 dark:text-primary-400 font-medium cursor-pointer hover:underline">Ask AI</span>
        </div>

      </div>
      )}
    </div>
  );
}
