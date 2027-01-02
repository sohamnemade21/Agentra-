import { ArrowUp, Bot, Check, ChevronDown, ImagePlus, LogOut, Plus, Settings2, UserRound, Workflow, X } from "lucide-react";
import React, { useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setUserData } from "@/redux/userSlice";
import { setSelectedAgent } from "@/redux/agentSlice";
import { agentChat, chat } from "@/features/chat";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const hideScrollbar =
  "[&::-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";

const darkPanel =
  "border border-white/10 bg-white/[0.04] shadow-[0_20px_60px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl";

const menuContent =
  "rounded-2xl border border-white/10 bg-[#1d2026]/95 p-1.5 text-zinc-100 shadow-2xl shadow-black/50 backdrop-blur-xl";

const menuItem =
  "rounded-xl text-zinc-300 hover:bg-white/10 hover:text-white focus:bg-white/10 focus:text-white";

const menuSeparator = "bg-white/10";

const iconBtn =
  "size-9 rounded-xl border border-white/10 bg-white/[0.05] p-0 text-zinc-300 hover:bg-white/10 hover:text-white";

const whiteBtn =
  "rounded-xl border-0 bg-white text-zinc-900 hover:bg-zinc-200 hover:text-zinc-900";


const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const logout = async () => {
  await fetch(`${API_URL}/api/auth/logout`, {
    credentials: "include",
  });
};

function Home() {
  const [logoutLoading, setLogoutLoading] = useState(false)
  const [messages, setMessages] = useState([])
  const [message, setMessage] = useState("")

  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [uploadedImage, setUploadedImage] = useState(null);
  const [imageUploading, setImageUploading] = useState(false);

  const { userData } = useSelector(state => state.user)
  const { agents, selectedAgent } = useSelector(state => state.agent)
  const fileInputRef = useRef(null)

  const dispatch = useDispatch()

  const handleLogout = async () => {
    setLogoutLoading(true)
    await logout()
    dispatch(setUserData(null))
    setLogoutLoading(false)


  }

  const handleSelectImage = (e) => {
    const file = e.target.files?.[0]
    if (!file) {
      return;
    }
    if (!file.type.startsWith("image/")) {
      setMessages((prev) => [
        ...prev, {
          role: "assistant",
          content: "Please select a valid image file."
        }
      ])
      return;
    }
    if (imagePreview) URL.revokeObjectURL(imagePreview)
    setSelectedImage(file)
    setImagePreview(URL.createObjectURL(file))
  }

  const uploadToCloudinary = async () => {
    if (uploadedImage?.secure_url) return uploadedImage;
    if (!selectedImage) return null;
    const cloudinaryCloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
    const cloudinaryUploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET

    if (!cloudinaryCloudName || !cloudinaryUploadPreset) {
      throw new Error(
        "Cloudinary config missing. Set VITE_CLOUDINARY_CLOUD_NAME and VITE_CLOUDINARY_UPLOAD_PRESET in frontend .env."

      );
    }
    setImageUploading(true)
    try {
      const formData = new FormData()
      formData.append("file", selectedImage)
      formData.append("upload_preset", cloudinaryUploadPreset)
      formData.append("folder", "Agentra/instagram")
      const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudinaryCloudName}/image/upload`, {
        method: "POST",
        body: formData
      })

      const data = await response.json()
      if (!response.ok || !data?.secure_url) {
        throw new Error(data?.error?.message || "Cloudinary image upload failed.");
      }

      const image = {
        secure_url: data.secure_url,
        public_id: data.public_id,
        width: data.width,
        height: data.height,
        format: data.format,

      }
      setUploadedImage(image)
      setImageUploading(false)
      return image

    } catch (error) {
      console.error(error)
      setImageUploading(false)
      throw error
    }

  }

  const clearSelectedImage = () => {
    if (imagePreview) URL.revokeObjectURL(imagePreview)
    setSelectedImage(null)
    setImagePreview("")
    setUploadedImage(null)
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!message.trim() && !selectedImage) return

    const userMessage = message.trim()
    setMessage("")

    let finalMessage = userMessage
    if (selectedImage) {
      try {
        const uploaded = await uploadToCloudinary()
        if (uploaded?.secure_url) {
          finalMessage = userMessage
            ? `${userMessage}\n\nImage URL: ${uploaded.secure_url}`
            : `Image URL: ${uploaded.secure_url}`
        }
        clearSelectedImage()
      } catch (err) {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: err?.message || "Image upload failed."
          }
        ])
        return;
      }
    }

    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        content: finalMessage
      }
    ])

    if (!selectedAgent) {
      const res = await chat(finalMessage)

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: typeof res === "string" ? res : res?.aiResponse || res?.message || "something went wrong"
        }
      ])
      return;
    } else {
      const res = await agentChat(finalMessage, selectedAgent.name)

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: typeof res === "string" ? res : res?.aiResponse || res?.message || "something went wrong"
        }
      ])
      return;
    }
  }

  return (
    <div className="relative flex h-dvh flex-col overflow-hidden bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,#2b2f3a_0%,#191b21_55%,#121317_100%)] text-white">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(0,0,0,0.35)_100%)]" />

      <header className='z-30 flex h-16 shrink-0 items-center justify-between px-4 sm:px-6'>

        <Link to={"/"} className='flex items-center gap-2.5'>
          <span className='grid size-8 place-items-center rounded-lg bg-white text-zinc-900'><Workflow size={17} /></span>
          <span className=''>Agentra</span>

        </Link>

        <div className="flex items-center gap-2.5">

          <DropdownMenu>
            <DropdownMenuTrigger render={<button type="button" aria-label="open profile menu" className="flex size-9 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-white/[0.05]" />}>
              {userData?.profilePicture ? <img src={userData?.profilePicture} alt="Profile" referrerPolicy="no-referrer" className="size-full object-cover"
              /> : <UserRound size={17} className="text-zinc-300" />}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className={`w-64 ${menuContent}`}>

              <div className="flex items-center gap-3 px-3 py-3">
                <div>
                  <p className="truncate text-xs text-zinc-500">{userData?.name || "user"}</p>
                  <p className="truncate text-xs text-zinc-500">{userData?.email || "email"}</p>
                </div>

              </div>






              <DropdownMenuSeparator className={menuSeparator} />

              <DropdownMenuItem onClick={handleLogout} disabled={logoutLoading} className="cursor-pointer gap-2 rounded-xl py-2.5 text-red-400 focus:bg-red-500/10 focus:text-red-400">
                {logoutLoading ? "Logging out..." : <><LogOut size={16} /> Logout</>}
              </DropdownMenuItem>



            </DropdownMenuContent>
          </DropdownMenu>


          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="outline" className={iconBtn} />}>
              <Workflow />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className={`w-56 ${menuContent}`}>


              <DropdownMenuItem render={<Link to="/agents" className="flex items-center gap-2.5 py-2.5" />} className={menuItem}>
                <Bot />My Agents
              </DropdownMenuItem>


              <DropdownMenuSeparator className={menuSeparator} />

              <DropdownMenuItem render={<Link to="/agents/new" className="flex items-center gap-2.5 py-2.5" />} className={menuItem}>
                <Bot />Create New Agent
              </DropdownMenuItem>

              <DropdownMenuItem render={<Link to="/integrations" className="flex items-center gap-2.5 py-2.5" />} className={menuItem}>
                <Settings2 />Integrations
              </DropdownMenuItem>

            </DropdownMenuContent>
          </DropdownMenu>


        </div>

      </header>

      <main className='flex min-h-0 flex-1 flex-col'>
        <section className='flex min-h-0 flex-1 flex-col'>

          <div className={`min-h-0 flex-1 overflow-y-auto ${hideScrollbar}`}>

            <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col gap-5 px-4 py-8 sm:px-6">

              {messages.length === 0 && (
                <div className='flex flex-1 flex-col items-center justify-center pb-8 text-center'>

                  <div className="mb-7 grid size-14 place-items-center rounded-2xl bg-white text-zinc-900">
                    <Workflow size={26} />
                  </div>

                  <p className="text-base text-violet-300/80">
                    Hi, {userData?.name || "User"}
                  </p>

                  <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
                    Can I help you with anything?
                  </h1>

                  <p className="mt-4 max-w-sm text-xs leading-5 text-zinc-500">
                    Ask questions, automate tasks, or upload an image to prepare an Instagram post.
                  </p>

                </div>
              )}

              {messages.map((message, index) => (
                <div key={index} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>

                  {
                    message.role === "assistant" && (
                      <div className="mr-3 mt-1 grid size-8 shrink-0 place-items-center rounded-lg bg-white text-zinc-900">
                        <Workflow size={15} />
                      </div>
                    )
                  }

                  <div
                    className={`max-w-[90%] break-words px-4 py-3 text-sm leading-7 sm:max-w-[80%] ${message.role === "user"
                      ? `rounded-2xl rounded-br-md text-white ${darkPanel}`
                      : "text-zinc-200"
                      }`}
                  >
                    <p className='whitespace-pre-wrap'>{message.content}</p>
                  </div>

                </div>
              ))}

            </div>

          </div>

          <div className='z-20 w-full shrink-0 px-3 pb-3 pt-2 sm:px-5 sm:pb-4'>
            <form onSubmit={handleSubmit} className={`mx-auto w-full max-w-2xl rounded-2xl p-3 transition-colors focus-within:border-white/25 ${darkPanel}`}>

              {imagePreview && (
                <div className="relative mb-2 inline-block">
                  <img
                    src={imagePreview}
                    alt="Selected preview"
                    className="h-16 w-16 rounded-xl border border-white/10 object-cover"
                  />
                  <button
                    type="button"
                    onClick={clearSelectedImage}
                    aria-label="Remove image"
                    className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-zinc-900 text-zinc-200 border border-white/20 hover:bg-red-500 hover:text-white"
                  >
                    <X size={11} />
                  </button>
                </div>
              )}

              <Textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={"Ask me anything..."}
                className={`min-h-20 resize-none border-0 !bg-transparent px-2 py-1.5 text-sm text-white shadow-none placeholder:text-zinc-500 focus-visible:ring-0 ${hideScrollbar}`} />

              <div className="flex items-center justify-between gap-3 pt-2">
                <Button
                onClick={()=>fileInputRef.current.click()}
                  type="button"
                  variant="ghost"
                  aria-label="Attach image"
                  title="Attach image"
                  className="size-8 rounded-lg text-zinc-300 hover:bg-white/10 hover:text-white">
                    <input type = 'file' ref = {fileInputRef} accept = 'image/*' onChange = {(e)=>handleSelectImage(e)} hidden/>
                  <ImagePlus size={17} />
                </Button>

                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <Button
                        type='button'
                        variant='ghost'
                        className='h-8 max-w-48 gap-2 rounded-lg border border-white/10 bg-white/[0.05] px-2.5 text-xs text-zinc-300 hover:bg-white/10 hover:text-white'
                      />
                    }
                  >
                    <Bot size={14} className='shrink-0' /><span className='truncate'>{selectedAgent?.name || "Agent Not Selected"}</span>
                    <ChevronDown size={14} />
                  </DropdownMenuTrigger>

                  <DropdownMenuContent align="start" side="top" className={`mb-2 w-60 ${menuContent}`}>

                    {(!agents || agents.length === 0) && <DropdownMenuItem className={menuItem}>No Agents Found</DropdownMenuItem>}

                    {
                      agents?.map((agent, index) => (
                        <DropdownMenuItem
                          key={agent?._id || index}
                          onClick={() => dispatch(setSelectedAgent(agent))}
                          className={`cursor-pointer gap-2 ${menuItem}`}
                        >
                          <Bot size={15} className="shrink-0 text-violet-300" />
                          <span className='truncate'>{agent?.name}</span>

                          {selectedAgent?._id === agent?._id && <Check className='ml-auto text-xs text-violet-300' />}

                        </DropdownMenuItem>
                      ))
                    }
                    <DropdownMenuSeparator className={menuSeparator} />
                    <DropdownMenuItem render={<Link to="/agents/new" className="flex items-center gap-2" />} className={menuItem}>
                      <Plus size={15} /> Create New Agent
                    </DropdownMenuItem>



                  </DropdownMenuContent>
                </DropdownMenu>

                <div className="flex items-center gap-2">
                  <Button
                    type="submit"
                    size="icon"
                    disabled={imageUploading}
                    aria-label="send message"
                    className={`size-8 shrink-0 ${whiteBtn} disabled:bg-white/10
                  disabled:text-zinc-500 `}>
                    <ArrowUp size={16} />

                  </Button>

                </div>

              </div>

            </form>

          </div>

        </section>

      </main>

    </div >
  )
}

export default Home;