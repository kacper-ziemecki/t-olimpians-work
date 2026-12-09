// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Obwarzanki (obw) - V OIG, etap II

    Obserwacje:
    1. Dwa obwarzanki da się przełożyć przez siebie, gdy przedziały otwarte (w, z) są
       rozłączne (z jednego <= w drugiego). Kolejność dwóch obwarzanków zmienia się tylko
       przez bezpośrednie przełożenie.
    2. Wybrany obwarzanek zdejmujemy z jednej strony, np. z lewej. Każdy obwarzanek po lewej,
       który na nią koliduje, trzeba zdjąć (z lewej). Zdejmowany obwarzanek też musi minąć
       wszystkich po swojej lewej - kolidujących z nim trzeba zdjąć itd. Taki zbiór
       (domknięcie) wystarcza: zdejmujemy jego elementy od lewej, przekładając przez pozostałe.
    3. Idąc od wybranego w lewo, obwarzanek k zdejmujemy, gdy koliduje z którymś już
       zdejmowanym (lub wybranym). Suma przedziałów zdejmowanych jest spójna, więc wystarczy
       pamiętać [lo, hi] i sprawdzać w_k < hi oraz z_k > lo.
    4. Wynik to minimum z liczby zdjętych przy wyjmowaniu z lewej i z prawej strony.
    Złożoność: O(n).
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

int n, m;
vector<int> w, z;

int policz(int krok){ // ile obwarzanków trzeba zdjąć idąc od m w kierunku krok
    int lo = w[m], hi = z[m], ile = 0;
    for(int k = m + krok; k >= 1 && k <= n; k += krok){
        if(w[k] < hi && z[k] > lo){ // koliduje z sumą przedziałów zdejmowanych
            ile++;
            lo = min(lo, w[k]);
            hi = max(hi, z[k]);
        }
    }
    return ile;
}

void solve(){
    cin >> n >> m;
    w.resize(n + 1); z.resize(n + 1);
    for(int i = 1; i <= n; i++) cin >> w[i] >> z[i];
    cout << min(policz(-1), policz(1)) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
