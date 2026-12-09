// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Śnieżynki (sni) - XI OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Gwiazda z k >= 2 patyczków ma k wolnych końców; każde dokładanie podwaja liczbę końców,
       a dokładanie trzeba wykonać co najmniej raz (dla n = 6 jest tylko jedna śnieżynka).
    2. Po d >= 1 dokładaniach zużywamy k(1 + 2 + ... + 2^d) = k(2^(d+1) - 1) patyczków.
    3. Odpowiedź: liczba j >= 2, dla których (2^j - 1) dzieli n oraz n / (2^j - 1) >= 2.
    Złożoność: O(t log n).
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
    int t;
    cin >> t;
    while(t--){
        long long n;
        cin >> n;
        int wynik = 0;
        for(int j = 2; (1LL << j) - 1 <= n; j++){
            long long d = (1LL << j) - 1; // 1 + 2 + ... + 2^(j-1)
            if(n % d == 0 && n / d >= 2) wynik++;
        }
        cout << wynik << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
