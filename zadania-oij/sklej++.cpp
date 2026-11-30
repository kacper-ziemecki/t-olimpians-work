// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Sklej++ (skl) - XVIII OIJ, III etap

    Obserwacje:
    1. Sposób uzyskania napisu = wybór znaków '+', które są separatorami. Separator nie może być
       pierwszym ani ostatnim znakiem, a dwa separatory nie mogą sąsiadować (części są niepuste).
    2. Maksymalne bloki plusów rozdzielone innymi znakami są niezależne. Blok m plusów otoczony literami
       daje F(m + 2) sposobów (zbiory bez dwóch sąsiadów na ścieżce; F = 1, 1, 2, 3, 5, 8, ...),
       więc liczba sposobów to iloczyn takich liczb Fibonacciego. Plusy na brzegach nic nie dają.
    3. Najkrótszy napis ma postać a+..+a+..+a...a: czynnik F(m + 2) kosztuje m + 1 znaków
       (blok plusów i litera za nim), plus jedna litera na początku.
    4. Szukamy rozkładu N na iloczyn liczb Fibonacciego >= 2 o najmniejszym koszcie. Spamiętywanie po
       dzielnikach: koszt(n) = min po F | n z (koszt czynnika F + koszt(n / F)). Brak rozkładu -> NIE.
    5. Stanów jest najwyżej tyle, ile dzielników N (~10^5), liczb Fibonacciego <= 10^18 jest ~85.
       Najdłuższa odpowiedź (N = 2^59) ma ok. 120 znaków, więc limit 100 000 nigdy nie przeszkadza.
    Złożoność: O(d(N) * 85 * log d(N)).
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

const int INF = 1e9;
vector<ll> fib;               // fib[k] = F(k + 3) = 2, 3, 5, 8, ...: blok k + 1 plusów, koszt k + 2
map<ll, pair<int,int>> memo;  // n -> (minimalny koszt, indeks pierwszego czynnika)

int koszt(ll n){ // minimalna liczba znaków (bez pierwszej litery), by uzyskać iloczyn n
    if(n == 1) return 0;
    auto it = memo.find(n);
    if(it != memo.end()) return it->second.first;
    int best = INF, wyb = -1;
    for(int k = 0; k < (int)fib.size() && fib[k] <= n; k++)
        if(n % fib[k] == 0){
            int c = koszt(n / fib[k]);
            if(c < INF && c + k + 2 < best){
                best = c + k + 2;
                wyb = k;
            }
        }
    memo[n] = {best, wyb};
    return best;
}

void solve(){
    ll n;
    cin >> n;
    fib = {2, 3};
    while(true){
        ll nast = fib[fib.size() - 1] + fib[fib.size() - 2];
        if(nast > (ll)1e18) break;
        fib.pb(nast);
    }

    int c = koszt(n);
    if(c >= INF || c + 1 > 100000){
        cout << "NIE" << endl;
        return;
    }

    string s = "a";
    for(ll m = n; m > 1; ){ // odtwarzamy czynniki (obs. 3)
        int k = memo[m].second;
        s += string(k + 1, '+');
        s += 'a';
        m /= fib[k];
    }
    cout << s << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
