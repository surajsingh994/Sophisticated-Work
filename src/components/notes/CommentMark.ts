import { Mark, mergeAttributes } from '@tiptap/core';

export const CommentMark = Mark.create({
  name: 'comment',
  
  addOptions() {
    return {
      HTMLAttributes: {
        class: 'bg-yellow-200/50 dark:bg-yellow-500/20 border-b-2 border-yellow-400 cursor-pointer',
      },
    }
  },

  parseHTML() {
    return [
      {
        tag: 'span[data-comment-id]',
      },
    ]
  },

  renderHTML({ HTMLAttributes }) {
    return ['span', mergeAttributes(this.options.HTMLAttributes, HTMLAttributes), 0]
  },

  // @ts-ignore
  addCommands() {
    return {
      // @ts-ignore
      setComment: (commentId: string) => ({ commands }) => {
        return commands.setMark(this.name, { 'data-comment-id': commentId })
      },
      // @ts-ignore
      unsetComment: (commentId: string) => ({ commands }) => {
        return commands.unsetMark(this.name)
      },
    }
  },
})
