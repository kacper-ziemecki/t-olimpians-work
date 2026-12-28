// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Kolorowy ogród (kol) - XXXIV OI, I etap

    Obserwacje:
    1. Wystarczą dwa kolory i ta sama konstrukcja dla każdego k oraz t. Robot jedzie poziomo do
       kolumny x = 0, a potem pionowo do koca, więc robi najwyżej |x| + |y| kroków.
    2. Prawa połowa (x > 0) jest cała w kolorze 0, a lewa (x < 0) cała w kolorze 1. Samo 0 wokół
       oznacza "jedź na zachód", samo 1 "jedź na wschód". Tylko w kolumnie x = 0 sąsiad ze wschodu
       ma kolor 0, a z zachodu 1 jednocześnie z odpowiednim układem w pionie.
    3. W kolumnie x = 0 kierunek trzeba odczytać z trójki (północ, ja, południe). Powyżej koca
       powtarzamy 001, co daje trójki {001, 010, 100}. Poniżej powtarzamy 011, co daje
       {011, 110, 101}. Zbiory są rozłączne, więc robot wie, czy jechać na południe, czy na północ.
    4. Pola x = 1 i x = -1 widzą kolumnę środkową z boku. Dają wzorce z trójką 000 (na zachód)
       albo 111 (na wschód), a te trójki w kolumnie x = 0 nigdy nie występują.
    5. Na polach stykających się z kocem robot wjeżdża na niego sam.
    Złożoność: O(rozmiar ogrodu).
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

const int R = 1000;

int kolor(int x, int y){
    if(x > 0) return 0;
    if(x < 0) return 1;
    int r = abs(y) % 3;
    if(y > 0) return r == 0;  // powyżej koca: 001 001 ...
    return r != 0;            // poniżej koca: 011 011 ...
}

void solve(){
    int k, t;
    cin >> k >> t;
    for(int y = R; y >= -R; y--)
        for(int x = -R; x <= R; x++)
            cout << kolor(x, y) + 1 << (x == R ? '\n' : ' ');

    // instrukcja: ja, północ, wschód, południe, zachód -> kierunek
    vector<pair<array<int, 5>, char>> instr;
    instr.pb({{0, 0, 0, 0, 0}, 'W'}); // wnętrze prawej połowy
    instr.pb({{0, 0, 0, 0, 1}, 'W'}); // x = 1 obok jedynki
    instr.pb({{1, 1, 1, 1, 1}, 'E'}); // wnętrze lewej połowy
    instr.pb({{1, 1, 0, 1, 1}, 'E'}); // x = -1 obok zera
    for(int m = 1; m <= 6; m++){      // trójka (północ, ja, południe) bez 000 i 111
        int n = m >> 2 & 1, ja = m >> 1 & 1, s = m & 1;
        instr.pb({{ja, n, 0, s, 1}, n + ja + s == 1 ? 'S' : 'N'});
    }
    cout << instr.size() << endl;
    for(auto &[w, kier] : instr){
        for(int c : w) cout << c + 1 << ' ';
        cout << kier << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
