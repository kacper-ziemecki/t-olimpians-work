// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    NWD (nwd) - XXXIV OI, I etap

    Obserwacje:
    1. Szukamy największego k, które ma niezerową wielokrotność pasującą do A i drugą pasującą do B.
       Niech A będzie wzorcem z mniejszą liczbą znaków zapytania.
    2. Wzorzec dzielimy na górne cyfry i 5 dolnych. Gotowe tablice mówią, które połówki pasują,
       więc sprawdzenie wielokrotności to dwa odczyty z pamięci i dodawanie z przeniesieniem.
    3. "Czy k ma wielokrotność pasującą do B": dla dużych k przeglądamy wielokrotności (10^n / k),
       dla małych k zaznaczamy reszty modulo k dolnych połówek i dla każdej górnej szukamy
       reszty uzupełniającej.
    4. Gdy A ma co najwyżej 4 znaki zapytania, to możliwych liczb jest najwyżej 10^4. Rozkładamy je
       na czynniki, zbieramy wszystkie dzielniki i sprawdzamy je z B od największego.
    5. Gdy oba wzorce mają co najmniej 5 znaków zapytania, wynik jest duży. Przeglądamy k
       przedziałami (g, 2g] od góry. Dla każdego m szukamy liczb x pasujących do A i podzielnych
       przez m, dla których k = x / m leży w przedziale, i sprawdzamy k z B. Pierwszy przedział
       z trafieniem zawiera wynik.
    6. Podzielne x znajdujemy bez przeglądania wszystkich: A dzielimy tak, by obie połówki miały
       podobną liczbę znaków zapytania, dolne połówki grupujemy po reszcie modulo m, a dla każdej
       górnej bierzemy tylko grupę z resztą uzupełniającą.
    7. Stałe końcowe cyfry B odrzucają wiele k od razu: jeśli B kończy się na r (p stałych cyfr),
       to nwd(k, 10^p) musi dzielić r.
    8. Gdy B to same znaki zapytania, wynikiem jest największa liczba pasująca do A.
*/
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

typedef long long ll;
typedef unsigned int u32;

const u32 P = 100000; // podział: 5 dolnych cyfr i reszta

struct Wzorzec {
    int pyt = 0;
    u32 konPot = 1, kon = 0;    // stałe końcowe cyfry: liczba = kon modulo konPot
    vector<u32> gora, dol;      // pasujące połówki, rosnąco
    vector<char> okG, okD;
    void init(string s){
        s = string(10 - s.size(), '0') + s;
        for(char c : s) pyt += c == '?';
        for(int i = 9; i > 0 && s[i] != '?'; i--){
            kon += (s[i] - '0') * konPot;
            konPot *= 10;
        }
        auto licz = [](const string &w, vector<u32> &lista, vector<char> &ok){
            ok.assign(P, 0);
            for(u32 x = 0; x < P; x++){
                u32 y = x;
                bool dobrze = true;
                for(int i = 4; i >= 0; i--, y /= 10)
                    if(w[i] != '?' && u32(w[i] - '0') != y % 10) dobrze = false;
                if(dobrze){ ok[x] = 1; lista.pb(x); }
            }
        };
        licz(s.substr(0, 5), gora, okG);
        licz(s.substr(5), dol, okD);
    }
    u32 najwieksza() const { return gora.back() * P + dol.back(); }

    // czy istnieje niezerowa wielokrotność k pasująca do wzorca
    bool ma(u32 k, vector<char> &reszty) const {
        u32 mx = najwieksza();
        if(k > mx || kon % __gcd(k, konPot)) return false;
        if(mx / k <= 60000){
            u32 kg = k / P, kd = k % P, g = 0, d = 0, mg = gora.back();
            while(true){
                g += kg; d += kd;
                if(d >= P){ d -= P; g++; }
                if(g > mg) return false;
                if(okD[d] && okG[g]) return true;
            }
        }
        reszty.assign(k, 0);
        for(u32 x : dol) if(x) reszty[x % k] = 1;
        bool zero = dol[0] == 0;
        for(u32 g : gora){
            u32 r = ll(g) * P % k;
            r = r ? k - r : 0;
            if(reszty[r]) return true;
            if(zero && r == 0 && g) return true;
        }
        return false;
    }
};

// wszystkie liczby pasujące do napisu w, malejąco
vector<u32> pasujace(const string &w){
    vector<u32> v = {0};
    for(char c : w){
        vector<u32> nv;
        for(u32 x : v)
            for(char d = '9'; d >= '0'; d--)
                if(c == '?' || c == d) nv.pb(x * 10 + (d - '0'));
        v = nv;
    }
    return v;
}

void solve(){
    int n;
    string sa, sb;
    cin >> n >> sa >> sb;
    Wzorzec A, B;
    A.init(sa);
    B.init(sb);
    if(A.pyt > B.pyt){ swap(A, B); swap(sa, sb); }
    vector<char> reszty;

    if(B.pyt == n){ // B może być dowolną liczbą, w szczególności równą A
        cout << A.najwieksza() << endl;
        return;
    }

    if(A.pyt <= 4){
        vector<int> pierwsze;
        for(int i = 2; i < 31700; i++){
            bool p = true;
            for(int q : pierwsze){
                if(q * q > i) break;
                if(i % q == 0){ p = false; break; }
            }
            if(p) pierwsze.pb(i);
        }
        vector<u32> kand;
        for(u32 g : A.gora)
            for(u32 d : A.dol){
                u32 x = g * P + d;
                if(!x) continue;
                size_t pocz = kand.size();
                kand.pb(1);
                auto dodaj = [&](u32 p, int e){
                    size_t kon = kand.size();
                    u32 pot = 1;
                    while(e--){
                        pot *= p;
                        for(size_t i = pocz; i < kon; i++) kand.pb(kand[i] * pot);
                    }
                };
                for(int p : pierwsze){
                    if(u32(p) * p > x) break;
                    int e = 0;
                    while(x % p == 0){ x /= p; e++; }
                    if(e) dodaj(p, e);
                }
                if(x > 1) dodaj(x, 1);
            }
        sort(kand.rbegin(), kand.rend());
        kand.erase(unique(kand.begin(), kand.end()), kand.end());
        for(u32 k : kand)
            if(B.ma(k, reszty)){
                cout << k << endl;
                return;
            }
        return;
    }

    int c = n, zn = 0; // dolna połówka A: cyfry od c do końca, około połowa znaków zapytania
    u32 pot = 1;
    while(zn < A.pyt / 2){ zn += sa[--c] == '?'; pot *= 10; }
    vector<u32> G = pasujace(sa.substr(0, c)), D = pasujace(sa.substr(c));
    u32 mxA = A.najwieksza(), naj = 0;
    vector<int> pocz, nast(D.size());
    for(u32 g = mxA / 2; naj == 0; g /= 2){
        u32 gorne = 2 * g + 1; // szukamy k z przedziału [g + 1, 2g + 1]
        for(u32 m = 1; m <= mxA / (g + 1) && ll(mxA) > ll(naj) * m; m++){
            if(pocz.size() < m) pocz.resize(m, -1);
            for(size_t i = 0; i < D.size(); i++){ // listy dolnych połówek o tej samej reszcie
                nast[i] = pocz[D[i] % m];
                pocz[D[i] % m] = i;
            }
            for(u32 gx : G){
                u32 baza = gx * pot;
                if(baza > ll(gorne) * m) continue;
                if(ll(baza) + pot <= ll(max(g, naj)) * m) break;
                u32 r = baza % m;
                for(int i = pocz[r ? m - r : 0]; i != -1; i = nast[i]){
                    u32 k = (baza + D[i]) / m;
                    if(k > max(g, naj) && k <= gorne && B.ma(k, reszty)) naj = k;
                }
            }
            for(u32 d : D) pocz[d % m] = -1;
        }
    }
    cout << naj << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
