// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Kabelki 2 (kbd) - XX OIJ, III etap

    Obserwacje:
    1. Jeśli wszystkie kabelki mają wspólny punkt P, to P nie jest gniazdem (inaczej inny kabelek
       przechodziłby przez gniazdo -> 3 gniazda współliniowe). P leży więc ściśle wewnątrz każdego
       odcinka, a prosta zawierająca kabelek XY ma po obu stronach dokładnie po N - 1 gniazd
       (każdy inny kabelek przecina ją w P, więc ma końce po przeciwnych stronach).
    2. Najniższy punkt X (przy remisie najbardziej lewy) widzi pozostałe 2N - 1 punktów w kącie < 180°.
       Prosta przez X i k-ty z nich w kolejności kątowej ma k - 1 punktów z jednej strony
       i 2N - 1 - k z drugiej. Z obs. 1 partner X to dokładnie N-ty punkt (mediana kątowa).
    3. Po usunięciu pary X-Y reszta jest poprawną instancją dla N - 1 kabelków (z tym samym P),
       więc tak samo wyznaczamy drugą wymuszoną parę X2-Y2. Wtedy P = przecięcie prostych XY i X2Y2.
       P musi leżeć ściśle wewnątrz XY i (z treści) mieć współrzędne całkowite - inaczej NIE.
    4. Sprawdzenie P: sortujemy kątowo wektory P->Q. W poprawnym ułożeniu kierunki są parami
       przeciwne, więc i-ty oraz (i+N)-ty wektor muszą być przeciwnie skierowane
       (iloczyn wektorowy = 0, skalarny < 0). Jeśli tak - to są szukane pary, wpp. NIE.
    5. Iloczyny wektorowe sięgają 8 * 10^18, a przy liczeniu P jeszcze więcej - używamy __int128.
    Złożoność: O(N log N).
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
typedef __int128 LL;

struct pt{ ll x, y; };
pt operator-(pt a, pt b){ return {a.x - b.x, a.y - b.y}; }
LL cross(pt a, pt b){ return (LL)a.x * b.y - (LL)a.y * b.x; }
LL dot(pt a, pt b){ return (LL)a.x * b.x + (LL)a.y * b.y; }

// wyjmuje ze zbioru najniższy punkt X i jego wymuszonego partnera Y (obs. 2)
pair<pt, pt> wymuszonaPara(vector<pt> &p){
    int lo = 0;
    for(int i = 1; i < (int)p.size(); i++)
        if(p[i].y < p[lo].y || (p[i].y == p[lo].y && p[i].x < p[lo].x)) lo = i;
    swap(p[lo], p.back());
    pt X = p.back();
    p.pop_back();
    // zostało 2M - 1 punktów, wszystkie "nad" X; mediana kątowa ma indeks M - 1
    int m = p.size() / 2;
    nth_element(p.begin(), p.begin() + m, p.end(), [&](pt a, pt b){ return cross(a - X, b - X) > 0; });
    pt Y = p[m];
    p.erase(p.begin() + m);
    return {X, Y};
}

void solve(){
    int n;
    cin >> n;
    vector<pt> p(2 * n);
    for(auto &q : p) cin >> q.x >> q.y;

    vector<pt> reszta = p;
    auto [X, Y] = wymuszonaPara(reszta);   // pierwszy wymuszony kabelek
    auto [X2, Y2] = wymuszonaPara(reszta); // drugi wymuszony kabelek

    // P = X + (Y - X) * tn / den - przecięcie prostych XY i X2Y2 (obs. 3)
    pt r = Y - X, q = Y2 - X2;
    LL den = cross(r, q), tn = cross(X2 - X, q);
    if(den < 0) den = -den, tn = -tn;
    if(den == 0 || tn <= 0 || tn >= den || r.x * tn % den != 0 || r.y * tn % den != 0){
        cout << "NIE" << endl; // proste równoległe, P poza odcinkiem XY albo niecałkowite
        return;
    }
    pt P = {X.x + (ll)(r.x * tn / den), X.y + (ll)(r.y * tn / den)};

    // weryfikacja P (obs. 4)
    vector<pt> v;
    for(auto &Q : p){
        if(Q.x == P.x && Q.y == P.y){ cout << "NIE" << endl; return; } // P nie może być gniazdem
        v.pb(Q - P);
    }
    auto pol = [](pt a){ return (a.y > 0 || (a.y == 0 && a.x > 0)) ? 0 : 1; }; // górna / dolna półpłaszczyzna
    sort(v.begin(), v.end(), [&](pt a, pt b){
        if(pol(a) != pol(b)) return pol(a) < pol(b);
        return cross(a, b) > 0;
    });
    for(int i = 0; i < n; i++)
        if(cross(v[i], v[i + n]) != 0 || dot(v[i], v[i + n]) >= 0){
            cout << "NIE" << endl;
            return;
        }
    for(int i = 0; i < n; i++)
        cout << P.x + v[i].x << ' ' << P.y + v[i].y << ' ' << P.x + v[i + n].x << ' ' << P.y + v[i + n].y << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
