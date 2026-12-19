const fs = require('node:fs')
const path = require('node:path')
const { createHash } = require('node:crypto')
const sharp = require('sharp')

const files = ['site.json','labels.json','activities.json','projects.json','creators.json','timer.json','home.json', 'about.json', 'community.json', 'chronicles.json', 'gallery.json', 'jobs/layout.json']
const cache = new Map()

async function optimize(url) {
  if (!/^\/ffxiv\/media\/[^?#\\]+\.(png|jpe?g|avif)$/i.test(url)) return url
  if (cache.has(url)) return cache.get(url)
  const file = url.slice('/ffxiv/'.length)
  if (file.split('/').some(part => !part || part.startsWith('.'))) throw Error('Invalid media path')
  if (fs.realpathSync(file) !== path.resolve(file)) throw Error('Unexpected media path')
  const bytes = fs.readFileSync(file)
  const image = sharp(bytes, {limitInputPixels: 48000000})
  const meta = await image.metadata()
  if (!['png','jpeg','heif'].includes(meta.format) || meta.pages > 1) return url
  const job = file.startsWith('media/jobs/')
  const output = await image.rotate()
    .resize(job ? 1800 : 2560, job ? 2000 : 2560, {fit:'inside', withoutEnlargement:true})
    .webp({quality:job ? 90 : 86, alphaQuality:96}).toBuffer()
  if (output.length >= bytes.length) return url
  const name = 'auto-' + createHash('sha256').update(output).digest('hex').slice(0,24) + '.webp'
  const target = path.posix.join(path.posix.dirname(file), name)
  if (!fs.existsSync(target)) fs.writeFileSync(target, output, {flag:'wx'})
  else if (!fs.readFileSync(target).equals(output)) throw Error('Conflicting file: ' + target)
  console.log(file, bytes.length, '->', output.length)
  const result = '/ffxiv/' + target
  cache.set(url, result)
  return result
}

async function visit(value) {
  if (!value || typeof value !== 'object') return
  for (const [key, child] of Object.entries(value)) {
    if (['image','icon','logo','background','roleIcon','stone','faqImage','galleryImage','chroniclesImage'].includes(key) && typeof child === 'string') value[key] = await optimize(child)
    else await visit(child)
  }
}

async function run() {
  for (const file of files) {
    const data = JSON.parse(fs.readFileSync(file,'utf8'))
    const before = JSON.stringify(data)
    await visit(data)
    if (before !== JSON.stringify(data)) fs.writeFileSync(file, JSON.stringify(data,null,2)+'\n')
  }
}
run().catch(error => { console.error(error); process.exitCode = 1 })
