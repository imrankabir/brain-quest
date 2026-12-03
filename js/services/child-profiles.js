export class ChildProfileService{
 constructor(db,repository){this.db=db;this.repository=repository}
 all(){return this.repository.all()}
 async create({nickname,avatar='🧑‍🚀',language='en'}){const clean=String(nickname||'').trim().slice(0,18);if(!clean)throw new Error('Please enter a nickname.');const profile={id:crypto.randomUUID?.()||`child-${Date.now()}-${Math.random().toString(36).slice(2,8)}`,nickname:clean,avatar,language,createdAt:new Date().toISOString()};await this.repository.save(profile);return profile}
 async update(id,changes){const profile=await this.repository.get(id);if(!profile)throw new Error('Child profile not found.');profile.nickname=String(changes.nickname??profile.nickname).trim().slice(0,18)||profile.nickname;profile.avatar=changes.avatar??profile.avatar;await this.repository.save(profile);return profile}
}
