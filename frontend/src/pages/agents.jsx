
import { deleteAgent, getAllAgent } from '@/features/agent'
import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Workflow, ArrowLeft, Bot, Plus, Search, Trash2, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useDispatch, useSelector } from 'react-redux'
import { setAgents, setAgentsLoading, setDelete, setSelectedAgent } from '@/redux/agentSlice'


const darkPanel =
  "border border-white/10 bg-white/[0.04] shadow-[0_20px_60px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl";

const whiteBtn =
  "rounded-xl border-0 bg-white text-zinc-900 hover:bg-zinc-200 hover:text-zinc-900";

function agents() {

  const [search, setSearch] = useState("")

  const dispatch = useDispatch()
  const { agents, agentsLoading: loading } = useSelector(state => state.agent)

  const fetchAgents = async () => {
    dispatch(setAgentsLoading(true))
    try {
      const data = await getAllAgent()
      dispatch(setAgents(Array.isArray(data) ? data : []))
      dispatch(setAgentsLoading(false))

      console.log(data)
    } catch (error) {
      dispatch(setAgentsLoading(false))
      console.log(error)
    }
  }

  useEffect(() => {
    fetchAgents()
  }, [])

  const handleDelete = async (id) => {
    try {
      await deleteAgent(id)
      dispatch(setDelete(id))
    } catch (error) {
      console.log(error)
    }
  }

  const filteredAgents = (Array.isArray(agents) ? agents : []).filter((agent) => {
    const query = search.toLowerCase()

    return (
      agent?.name?.toLowerCase()?.includes(query) ||
      agent?.instructions?.toLowerCase()?.includes(query) ||
      agent?.knowledgeBase?.toLowerCase()?.includes(query)
    )
  })

  return (
    <div className="relative min-h-screen bg-[radial-gradient(ellipse_80%_50%_at_50%_0%,#2b2f3a_0%,#191b21_55%,#121317_100%)] text-white">

      <div
        aria-hidden
        className='pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(0,0,0,0.35)_100%)]'
      />

      <div className='relative z-10'>

        <header className='z-30 flex h-16 shrink-0 items-center justify-between px-4 sm:px-6'>

          <Link to={"/"} className='flex items-center gap-2.5'>
            <span className='grid size-8 place-items-center rounded-lg bg-white text-zinc-900'>
              <Workflow size={17} />
            </span>
            <span className=''>Agentra</span>
          </Link>

          <div className="flex items-center gap-2.5">
            <span className="rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2 text-xs text-zinc-300 backdrop-blur-xl">
              {filteredAgents.length} {filteredAgents.length === 1 ? "agent" : "agents"}
            </span>
            <Link
              to="/"
              className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2 text-xs text-zinc-300 transition hover:bg-white/10 hover:text-white"
            >
              <ArrowLeft size={14} />
              <span>Back to Chat</span>
            </Link>
          </div>

        </header>

        <main className='mx-auto max-w-6xl px-4 py-10 sm:py-14'>
          <div className='flex flex-col justify-between gap-5 sm:flex-row sm:items-center'>
            <div>
              <div className="mb-3 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-violet-300/80">
                <Bot size={15} />
                Agent workspace
              </div>
              <h1 className='text-3xl font-semibold tracking-tight sm:text-4xl'>My Agents</h1>
              <p className='mt-2 text-sm text-zinc-400'>Manage your AI agent and choose one to get started.</p>
            </div>

            <Button
              nativeButton={false}
              render={<Link to="/agents/new" />}
              className={`h-10 items-center gap-2 px-4 ${whiteBtn}`}
            >
              <Plus size={17} className="shrink-0" />
              <span>Create Agent</span>
            </Button>
          </div>

          <div className='mt-9 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
            <div className='relative w-full sm:max-w-sm'>
              <Search
                size={17}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search agents..."
                className="h-10 rounded-xl border border-white/10 bg-white/[0.04] pl-9 text-white backdrop-blur-xl placeholder:text-zinc-500 focus-visible:border-white/25 focus-visible:ring-white/10" />
            </div>
          </div>

          {filteredAgents.length > 0 && (
            <div className='mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
              {filteredAgents.map((agent) => (
                <div
                  key={agent._id}
                  className={`rounded-2xl p-5 transition hover:border-white/30 hover:bg-white/[0.08] ${darkPanel}`}
                >
                  <div className='flex items-center justify-between gap-3'>
                    <div className='flex min-w-0 items-center gap-3'>
                      <span className='grid size-9 shrink-0 place-items-center rounded-xl bg-white/10 text-white'>
                        <Bot size={18} />
                      </span>
                      <h2 className='truncate text-sm font-medium text-white'>{agent.name}</h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDelete(agent._id)}
                      aria-label={`Delete ${agent.name}`}
                      className='grid size-8 shrink-0 place-items-center rounded-lg text-zinc-400 transition hover:bg-red-500/15 hover:text-red-400'
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                  {agent.instructions && (
                    <p className='mt-3 line-clamp-2 text-xs text-zinc-500'>{agent.instructions}</p>
                  )}

                  <div className='mt-5 flex items-center justify-between border-t border-white/[0.08] pt-4'>
                    <span className='text-xs text-zinc-600'>
                      My Agents

                    </span>
                    <Button
                      nativeButton={false}
                      render={<Link to="/" state={{ selectedAgentId: agent._id }} />}
                      onClick={() => dispatch(setSelectedAgent(agent))}
                      variant="ghost"
                      size="sm"
                      className="h-8 gap-1.5 rounded-lg text-zinc-300 hover:bg-white/10 hover:text-white"
                    >
                      <span>Use Agent</span>
                      <ArrowLeft size={16} className="rotate-180 shrink-0" />
                    </Button>
                  </div>
                </div>


              ))}
            </div>
          )}

          {!loading && filteredAgents.length === 0 && (
            <div className='mt-6 flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-white/[0.02] px-5 text-center'>

              <div className="grid size-12 place-items-center rounded-xl bg-white text-zinc-900">
                <Bot size={23} />
              </div>

              <h2 className="mt-4 text-base font-medium text-white">
                {search ? "No agents found" : "No agents yet"}
              </h2>

              <p className="mt-2 max-w-sm text-sm leading-6 text-zinc-500">
                {search
                  ? "Try searching with another name or keyword."
                  : "Create your first AI agent to get started."}
              </p>

            </div>
          )}




        </main>

      </div >




    </div >
  )
}

export default agents
