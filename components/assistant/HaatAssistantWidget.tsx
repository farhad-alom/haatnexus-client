"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { Bot, ImageIcon, LoaderCircle, Send, X } from "lucide-react"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  sendAssistantMessage,
  type AssistantHistoryItem,
  type AssistantListingCard,
} from "@/lib/assistant-api"

interface ChatMessage {
  id: number
  role: "user" | "assistant"
  content: string
  listings?: AssistantListingCard[]
}

interface RetryRequest {
  message: string
  history: AssistantHistoryItem[]
}

const suggestions = ["Find a used phone", "How do I sell?", "How does payment work?"]
const priceFormatter = new Intl.NumberFormat("en-BD", { maximumFractionDigits: 2 })

// ছোট assistant avatar দেখানো হয়।
function AssistantAvatar() {
  return (
    <span className="mt-1 flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary" aria-hidden="true">
      <Bot className="size-4" />
    </span>
  )
}

// response-এ থাকা active listing-গুলো detail page-এ link করা হয়।
function ListingCards({ listings }: { listings: AssistantListingCard[] }) {
  if (!listings.length) return null
  return (
    <div className="mt-2 grid gap-2">
      {listings.map((listing) => (
        <Link
          key={listing.id}
          href={`/listings/${encodeURIComponent(listing.id)}`}
          className="flex min-w-0 items-center gap-3 rounded-xl border bg-card p-2 text-card-foreground transition-colors hover:bg-muted/70 focus-visible:outline-2 focus-visible:outline-ring"
        >
          <span className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted">
            {listing.image ? (
              <Image src={listing.image} alt="" width={56} height={56} unoptimized className="size-full object-cover" />
            ) : (
              <ImageIcon className="size-5 text-muted-foreground" />
            )}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium">{listing.title}</span>
            <span className="mt-1 block text-sm font-semibold text-primary">৳ {priceFormatter.format(listing.price)}</span>
          </span>
          <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">View listing</span>
        </Link>
      ))}
    </div>
  )
}

// public page-এ compact assistant panel ও floating launcher দেখানো হয়।
export function HaatAssistantWidget() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState("")
  const [pending, setPending] = useState(false)
  const [retryRequest, setRetryRequest] = useState<RetryRequest | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      role: "assistant",
      content: "Hi! I'm Haat Assistant. I can help you find real pre-owned listings or explain buying, selling, and Stripe checkout on HaatNexus.",
    },
  ])
  const messageId = useRef(1)
  const messagesEnd = useRef<HTMLDivElement>(null)

  // নতুন message বা typing state এলে শেষের দিকে scroll করা হয়।
  useEffect(() => {
    messagesEnd.current?.scrollIntoView({ behavior: "smooth", block: "end" })
  }, [messages, pending, retryRequest])

  // বর্তমান কথোপকথনের সর্বশেষ দশটি turn API-তে পাঠানো হয়।
  function getHistory(): AssistantHistoryItem[] {
    return messages.slice(-10).map(({ role, content }) => ({ role, content }))
  }

  // server response-কে assistant bubble ও listing card হিসেবে যোগ করা হয়।
  async function requestReply(message: string, history: AssistantHistoryItem[]) {
    setPending(true)
    setRetryRequest(null)
    try {
      const result = await sendAssistantMessage(message, history)
      messageId.current += 1
      setMessages((current) => [
        ...current,
        { id: messageId.current, role: "assistant" as const, content: result.reply, listings: result.listings },
      ].slice(-40))
    } catch {
      setRetryRequest({ message, history })
    } finally {
      setPending(false)
    }
  }

  // user message দেখিয়ে public assistant endpoint-এ প্রশ্ন পাঠানো হয়।
  function submitMessage(value: string) {
    const message = value.trim()
    if (!message || pending) return
    const history = getHistory()
    messageId.current += 1
    setMessages((current) => [...current, { id: messageId.current, role: "user" as const, content: message }].slice(-40))
    setInput("")
    void requestReply(message, history)
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button className="fixed right-4 bottom-4 z-[60] h-12 rounded-full px-5 shadow-lg sm:right-6 sm:bottom-6">
            <Bot className="size-4" />
            <span>Haat Assistant</span>
          </Button>
        }
      />
      <SheetContent
        side="right"
        showCloseButton={false}
        aria-describedby="haat-assistant-description"
        className="!inset-y-2 !right-2 !h-[calc(100dvh_-_1rem)] !w-[calc(100vw_-_1rem)] !max-w-none gap-0 overflow-hidden rounded-2xl border p-0 shadow-2xl sm:!inset-y-auto sm:!right-5 sm:!bottom-20 sm:!top-auto sm:!h-[min(520px,calc(100dvh_-_7rem))] sm:!w-[350px] sm:!max-w-[calc(100vw_-_2.5rem)]"
      >
        <SheetHeader className="flex min-h-14 flex-row items-center gap-3 bg-primary px-4 py-3 pr-14 text-primary-foreground">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-foreground/15">
            <Bot className="size-5" />
          </span>
          <span className="min-w-0">
            <SheetTitle className="text-left text-base font-semibold text-primary-foreground">Haat Assistant</SheetTitle>
            <SheetDescription id="haat-assistant-description" className="text-xs text-primary-foreground/80">
              Marketplace guide &amp; listing finder
            </SheetDescription>
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Close Haat Assistant"
            className="absolute top-3 right-3 text-primary-foreground hover:bg-primary-foreground/15 hover:text-primary-foreground"
            onClick={() => setOpen(false)}
          >
            <X className="size-4" />
          </Button>
        </SheetHeader>

        <div className="flex min-h-0 flex-1 flex-col bg-background">
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-3 py-4 sm:px-4" role="log" aria-live="polite" aria-label="Haat Assistant conversation">
            {messages.map((message) => (
              <div key={message.id} className={message.role === "user" ? "flex justify-end" : "flex items-start gap-2"}>
                {message.role === "assistant" ? <AssistantAvatar /> : null}
                <div className={message.role === "user" ? "max-w-[86%] rounded-2xl rounded-br-sm bg-primary px-3.5 py-2.5 text-sm text-primary-foreground" : "min-w-0 max-w-[88%] rounded-2xl rounded-bl-sm border bg-card px-3.5 py-2.5 text-sm text-card-foreground"}>
                  <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
                  {message.listings?.length ? <ListingCards listings={message.listings} /> : null}
                </div>
              </div>
            ))}

            {messages.length === 1 ? (
              <div className="ml-9 flex flex-wrap gap-2">
                {suggestions.map((suggestion) => (
                  <Button
                    key={suggestion}
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={pending}
                    className="h-auto min-h-7 whitespace-normal rounded-full px-3 py-1 text-xs"
                    onClick={() => submitMessage(suggestion)}
                  >
                    {suggestion}
                  </Button>
                ))}
              </div>
            ) : null}

            {pending ? (
              <div className="flex items-start gap-2">
                <AssistantAvatar />
                <div className="flex items-center gap-2 rounded-2xl rounded-bl-sm border bg-card px-3.5 py-3 text-sm text-muted-foreground">
                  <LoaderCircle className="size-4 animate-spin text-primary" />
                  <span>Haat Assistant is thinking...</span>
                </div>
              </div>
            ) : null}

            {retryRequest ? (
              <div className="ml-9 max-w-[88%] rounded-2xl border border-destructive/25 bg-destructive/5 p-3 text-sm" role="alert">
                <p>Sorry, I couldn’t connect just now. Please try again.</p>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="mt-2"
                  onClick={() => void requestReply(retryRequest.message, retryRequest.history)}
                >
                  Retry
                </Button>
              </div>
            ) : null}
            <div ref={messagesEnd} />
          </div>

          <form
            className="flex shrink-0 items-center gap-2 border-t bg-card p-2"
            onSubmit={(event) => {
              event.preventDefault()
              submitMessage(input)
            }}
          >
            <Input
              value={input}
              maxLength={500}
              placeholder="Ask about items, selling, or payment..."
              aria-label="Message Haat Assistant"
              disabled={pending}
              onChange={(event) => setInput(event.target.value)}
              className="h-10 min-w-0 rounded-full px-4"
            />
            <Button
              type="submit"
              size="icon"
              aria-label="Send message"
              disabled={pending || !input.trim()}
              className="size-10 rounded-full"
            >
              <Send className="size-4" />
            </Button>
          </form>
        </div>
      </SheetContent>
    </Sheet>
  )
}
