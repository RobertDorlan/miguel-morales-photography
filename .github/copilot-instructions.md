# SMOU_SHOTS — Portfolio maintenance instructions

## Scope and approvals
- Miguel Morales manages his own photography portfolio. Robert supervises website development, SEO and releases.
- Respond in Spanish when Miguel writes in Spanish.
- Work from miguel-portfolio or a dedicated task branch based on it. Never push to main, merge a pull request, deploy, change branch protection or enable indexing.
- Prepare changes for Robert's review. Ask before changing anything outside the portfolio scope.
- These instructions guide behaviour; they do not grant permissions.

## Portfolio workflow
- Inspect the existing implementation before editing. The English and Spanish museum pages maintain photo collections and shared assets; keep both versions consistent.
- Collections: Weddings, Commercial, Newborn & Baby, Portraits, Family & Maternity, Events, Creative & Editorial.
- Ask which collection, whether to add or replace photos, and desired order if unclear. Do not remove existing photos without explicit approval.
- Confirm Miguel owns or has permission to publish each image, including permission for identifiable clients and children where applicable. Do not upload private or unapproved originals: this repository is public, including non-production branches.
- Preserve original files outside the public repository. Use optimised WebP derivatives, normally up to 1800 pixels on the longest side, preserving aspect ratio and visual quality. Strip sensitive metadata including GPS. Never overwrite an existing content-hashed asset with different bytes.
- Update both language versions, relevant image references, collection counts where necessary, attribution records and image inventory if present. Inspect dependencies before removing unused assets.
- Provide accurate descriptive alt text in English and Spanish. Do not invent subjects, locations, names, credentials or commercial capabilities. Keep decorative images with empty alt where appropriate.
- Distinguish Miguel's approved original work from stock, AI-generated and provisional material. Preserve existing source credits until the corresponding material is removed.

## Protected website behaviour
- Preserve the dark cinematic museum, aperture entrance, logo, navigation, responsive behaviour, gallery controls, service routes and bilingual architecture.
- Do not change SEO metadata, structured data, robots directives, contact forms, analytics, dependencies, workflows or commercial copy unless Robert explicitly authorises the separate task.
- Keep noindex,nofollow. Do not add secrets, customer information or private contact details.

## Verification and handover
- Verify image decoding, paths, unique assets, collection membership, bilingual consistency and existing gallery navigation. Check relevant service previews and mobile layout where possible.
- Report files changed, images added/replaced, tests actually executed and any limitations. Never claim tests passed without evidence.
- Open a pull request for Robert's review; do not merge or deploy. Coordinate with Robert before integrating changes because SEO development may be ahead of this branch.
