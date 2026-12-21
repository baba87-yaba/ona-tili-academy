import {test,expect} from 'vitest'
import {groups,norm,words,title} from './core'
test('o‘zbekcha matn',()=>{expect(words("O‘zbekcha so‘z, asta-sekin!")).toBe(3);expect(norm(" OʻG‘IL ")).toBe("o'g'il")})
test('dastur',()=>{expect(groups).toHaveLength(13);expect(title("1-1")).toBe("Nutq tovushlari")})
