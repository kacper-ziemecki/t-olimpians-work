// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Podatki (podatki) - VIII OIG, zawody drużynowe, etap III

    Obserwacje:
    1. Płaci zawsze najbogatszy, a płatność to 1 lub 2, więc każdy, kto już płacił, ma majątek
       w {M-2, M-1, M}, gdzie M to obecne maksimum. Stan to liczności a, b, c na poziomach
       M, M-1, M-2 oraz nietknięte liczności niższych wartości.
    2. Poziom M obsługujemy hurtem: przez kolejne a dni płaci ktoś z wartością M (nikt nie
       wraca na M). Zależnie od parzystości pierwszego dnia ceil(a/2) lub floor(a/2) płatności
       to jedynki (trafiają do b), reszta to dwójki (trafiają do c).
    3. Potem M maleje o 1: a = b, b = c, c = liczba nietkniętych o wartości M-2.
       Dla M >= 2 każda płatność jest możliwa. Przy M = 1 da się zapłacić tylko w dzień
       nieparzysty (i następny dzień kończy zbiórkę), przy M = 0 koniec.
    4. Suma podatków do ~10^11 - long long.
    Złożoność: O(N + max A).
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

void solve(){
    int n;
    cin >> n;
    vector<int> A(n);
    int mx = 0;
    for(auto &x : A){ cin >> x; mx = max(mx, x); }
    vector<long long> cnt(mx + 1, 0);
    for(int x : A) cnt[x]++;
    auto ile = [&](int v){ return v >= 0 ? cnt[v] : 0LL; };
    long long M = mx, a = ile(mx), b = ile(mx - 1), c = ile(mx - 2), dzien = 1, suma = 0;
    while(M >= 2){
        // a dni z rzędu płaci ktoś z wartością M
        long long jedynki = (dzien % 2 == 1) ? (a + 1) / 2 : a / 2, dwojki = a - jedynki;
        suma += jedynki + 2 * dwojki;
        b += jedynki;
        c += dwojki;
        dzien += a;
        M--;
        a = b; b = c; c = ile(M - 2);
    }
    if(M == 1 && a > 0 && dzien % 2 == 1) suma += 1; // ostatnia płatność 1, potem nikt nie ma 2
    cout << suma << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
