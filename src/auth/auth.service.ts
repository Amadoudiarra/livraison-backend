import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Utilisateur } from '../utilisateurs/entities/utilisateur.entity.js';
import { ConnexionDto } from './dto/connexion.dto.js';
import { InscriptionDto } from './dto/inscription.dto.js';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Utilisateur)
    private readonly utilisateurRepository: Repository<Utilisateur>,
    private readonly jwtService: JwtService,
  ) {}

  async inscription(dto: InscriptionDto) {
    // 1. Le numéro est-il déjà pris ?
    const existe = await this.utilisateurRepository.findOneBy({ telephone: dto.telephone });
    if (existe) throw new ConflictException('Ce numéro est déjà utilisé');

    // 2. Transformer le mot de passe en empreinte
    const hash = await bcrypt.hash(dto.motDePasse, 10);

    // 3. Enregistrer avec l'empreinte, jamais le mot de passe en clair
    const utilisateur = this.utilisateurRepository.create({ ...dto, motDePasse: hash });
    const enregistre = await this.utilisateurRepository.save(utilisateur);

    // 4. Ne jamais renvoyer le mot de passe, même haché
    const { motDePasse, ...sansMotDePasse } = enregistre;
    return sansMotDePasse;
  }

  async connexion(dto: ConnexionDto) {
  // 1. Chercher l'utilisateur, en demandant EXPLICITEMENT le mot de passe
  //    (sinon select: false le cache)
  const utilisateur = await this.utilisateurRepository.findOne({
    where: { telephone: dto.telephone },
    select: { id: true, nom: true, role: true, motDePasse: true },
  });
  if (!utilisateur) {
    throw new UnauthorizedException('Téléphone ou mot de passe incorrect');
  }

  // 2. Comparer le mot de passe tapé avec l'empreinte
  const correct = await bcrypt.compare(dto.motDePasse, utilisateur.motDePasse);
  if (!correct) {
    throw new UnauthorizedException('Téléphone ou mot de passe incorrect');
  }

  // 3. Fabriquer le badge : on y met l'id et le rôle, jamais le mot de passe
  const jeton = await this.jwtService.signAsync({ sub: utilisateur.id, role: utilisateur.role });
  return { jeton };
}
}