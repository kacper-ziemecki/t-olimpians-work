// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Rzuty Piotrka (pie) - XIII OIG, zawody indywidualne, etap II

    Obserwacje:
    1. Suma dwóch nieparzystych liczb pierwszych jest parzysta i > 2, a 2 + 2 = 4 - więc pierwsza
       suma powstaje tylko z pary (2, p), gdzie p jest nieparzyste.
    2. Wynik = (liczba dwójek) * (liczba nieparzystych rzutów p, dla których p + 2 jest pierwsze).
    3. Pierwszość p + 2 <= 10^6 + 2 sprawdzamy sitem Eratostenesa. Wynik do 10^10 - long long.
    Złożoność: O(n + M log log M), M = 10^6.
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
    const int M = 1000005;
    vector<bool> zlozona(M, false); // sito
    zlozona[0] = zlozona[1] = true;
    for(int i = 2; 1LL * i * i < M; i++)
        if(!zlozona[i])
            for(int j = i * i; j < M; j += i) zlozona[j] = true;
    int n;
    cin >> n;
    long long dwojki = 0, dobre = 0;
    for(int i = 0; i < n; i++){
        int a;
        cin >> a;
        if(a == 2) dwojki++;
        else if(!zlozona[a + 2]) dobre++;
    }
    cout << dwojki * dobre << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
