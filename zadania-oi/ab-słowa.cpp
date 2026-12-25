// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Ladnie zbudowane slowo to poprawne nawiasowanie (a otwiera, b zamyka), czyli las drzew.
// 2. Las mozna tylko dzielic na dwie czesci i zamieniac je miejscami, wiec nie kazda kolejnosc drzew jest osiagalna (np. 1234 -> 2413 nie).
// 3. Podobne lasy maja te same drzewa z dokladnoscia do kolejnosci. Liczymy z tego hasz i porownujemy tylko slowa o tym samym haszu.
// 4. Gdy kazdy wezel ma co najwyzej 3 dzieci, osiagalna jest kazda kolejnosc, wiec cala grupa jest podobna.
// 5. W innych grupach sprawdzamy pary wprost z definicji z pamietaniem: stan to poczatek w X, poczatek w Y i dlugosc.
// 6. Podobienstwo nie jest przechodnie, wiec w grupie szukamy najwiekszego zbioru niezaleznego. Jesli sasiedzi v sa parami podobni, oplaca sie wziac v, inaczej rozgaleziamy.
#include<bits/stdc++.h>
#include<ext/pb_ds/tree_policy.hpp>
#include<ext/pb_ds/assoc_container.hpp>
using namespace std;
using namespace __gnu_pbds;
typedef tree<int, null_type, less<int>, rb_tree_tag, tree_order_statistics_node_update> pbds;
#define endl '\n'
#define pb push_back
void dbg_out(){cout << endl; }
template<typename Head, typename... Tail> void dbg_out(Head H, Tail... T){cout << ' ' << H; dbg_out(T...);}
#define dbg(...) cout << '(' << #__VA_ARGS__ << "):", dbg_out(__VA_ARGS__)

typedef unsigned long long ull;
typedef bitset<1000> zbior;

struct slowo{
    string s;
    vector<int> para, gl; // pozycja zamykajacego b; glebokosc przed znakiem
    vector<ull> h;        // suma haszy drzew-braci stojacych przed ta pozycja
    bool proste = 1;      // czy kazdy wezel ma co najwyzej 3 dzieci
};

ull mieszaj(ull x){ // splitmix64
    x += 0x9e3779b97f4a7c15ULL;
    x = (x ^ (x >> 30)) * 0xbf58476d1ce4e5b9ULL;
    x = (x ^ (x >> 27)) * 0x94d049bb133111ebULL;
    return x ^ (x >> 31);
}

// przechodzi las od pozycji p, zwraca sume haszy jego drzew
ull las(slowo &x, int &p, int g){
    ull suma = 0;
    int ile = 0;
    while(1){
        x.h[p] = suma;
        x.gl[p] = g;
        if(p == (int)x.s.size() || x.s[p] == 'b') break;
        int pocz = p++;
        suma += mieszaj(las(x, p, g + 1));
        x.para[pocz] = p++;
        ile++;
    }
    if(ile > 3) x.proste = 0;
    return suma;
}

int pam[201][201][101], runda; // pam / 2 = numer porownania, pam % 2 = wynik

// czy X[i..i+d) jest podobne do Y[j..j+d)
bool podobne(const slowo &x, const slowo &y, int i, int j, int d){
    if(x.h[i + d] - x.h[i] != y.h[j + d] - y.h[j]) return 0;
    if(x.s.compare(i, d, y.s, j, d) == 0) return 1;
    if(x.para[i] == i + d - 1) return podobne(x, y, i + 1, j + 1, d - 2); // pojedyncze drzewo
    int &r = pam[i][j][d / 2];
    if(r / 2 == runda) return r % 2;
    bool ok = 0;
    for(int k = x.para[i] + 1; k < i + d && !ok; k = x.para[k] + 1){ // podzial X przed pozycja k
        int a = k - i, b = d - a;
        if(y.gl[j + a] == y.gl[j]) // ta sama kolejnosc
            ok = podobne(x, y, i, j, a) && podobne(x, y, k, j + a, b);
        if(!ok && y.gl[j + b] == y.gl[j]) // zamieniona kolejnosc
            ok = podobne(x, y, i, j + b, a) && podobne(x, y, k, j, b);
    }
    r = 2 * runda + ok;
    return ok;
}

zbior sas[1000]; // slowa podobne do danego, razem z nim samym

// rozmiar najwiekszego zbioru parami niepodobnych slow z z
int niezalezny(zbior z){
    int wyn = 0;
    while(z.any()){
        int naj = -1, st = -1;
        bool wziety = 0;
        for(int v = z._Find_first(); v < 1000 && !wziety; v = z._Find_next(v)){
            zbior n = sas[v] & z;
            bool klika = 1; // czy sasiedzi v sa parami podobni
            for(int u = n._Find_first(); u < 1000 && klika; u = n._Find_next(u))
                if((n & ~sas[u]).any()) klika = 0;
            if(klika){
                wyn++;
                z &= ~n;
                wziety = 1;
            }
            else if((int)n.count() > st){
                st = n.count();
                naj = v;
            }
        }
        if(!wziety){ // slowo o najwiekszym stopniu bierzemy albo wyrzucamy
            int z_nim = 1 + niezalezny(z & ~sas[naj]);
            z[naj] = 0;
            return wyn + max(z_nim, niezalezny(z));
        }
    }
    return wyn;
}

void solve(){
    int n;
    cin >> n;
    map<ull, vector<slowo>> grupy;
    while(n--){
        slowo x;
        cin >> x.s;
        int m = x.s.size(), p = 0;
        x.para.resize(m + 1);
        x.gl.resize(m + 1);
        x.h.resize(m + 1);
        ull hasz = las(x, p, 0);
        auto &g = grupy[hasz];
        if(x.proste && !g.empty()) continue; // cala grupa jest podobna
        bool nowe = 1;
        for(auto &y : g) if(y.s == x.s) nowe = 0; // powtorki nic nie zmieniaja
        if(nowe) g.pb(x);
    }
    int wyn = 0;
    for(auto &para : grupy){
        auto &g = para.second;
        int k = g.size();
        zbior z;
        for(int i = 0; i < k; i++){
            z[i] = 1;
            sas[i].reset();
            sas[i][i] = 1;
            for(int j = 0; j < i; j++){
                runda++;
                if(podobne(g[i], g[j], 0, 0, g[i].s.size())) sas[i][j] = sas[j][i] = 1;
            }
        }
        wyn += niezalezny(z);
    }
    cout << wyn << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
