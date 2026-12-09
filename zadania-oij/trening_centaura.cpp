// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Trening Centaura (trening) - IX OIG, zawody drużynowe, etap I

    Obserwacje:
    1. Strzała z (0, 0) to półprosta - przebija balony leżące w tym samym kierunku.
    2. Kierunek punktu (x, y) to (x / d, y / d) dla d = nwd(|x|, |y|) (znaki zostają, bo półprosta
       ma zwrot). Wynik to liczba różnych kierunków.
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

void solve(){
    int n;
    cin >> n;
    vector<pair<int,int>> kier(n);
    for(auto &[x, y] : kier){
        cin >> x >> y;
        int d = __gcd(abs(x), abs(y)); // (0, 0) nie występuje, więc d > 0
        x /= d; y /= d;
    }
    sort(kier.begin(), kier.end());
    cout << unique(kier.begin(), kier.end()) - kier.begin() << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
