// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Domek z kart (dom) - III OIG, etap II

    Obserwacje:
    1. Karty zdejmujemy parami, więc myślimy o parach. Para p na piętrze i stoi na parach
       2p-1 i 2p piętra i+1 - pary tworzą pełne drzewo binarne z korzeniem na szczycie.
    2. Parę można zdjąć tylko po zdjęciu wszystkich par opartych na niej (przodków
       w drzewie), więc zdejmujemy spójne poddrzewo zawierające korzeń (albo nic),
       co najwyżej K = k/2 par.
    3. Plecak na drzewie: dla pary v liczymy best[j] = największą sumę poddrzewa
       zaczepionego w v z dokładnie j parami; łączymy wyniki dwóch dzieci (j <= 20).
    Złożoność: O(2^n * K^2).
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

const long long NEG = LLONG_MIN / 4;
int n, K;
vector<vector<long long>> a; // a[i][j] - j-ta karta (od 0) na piętrze i (od 1)

vector<long long> dfs(int i, int p){ // para p (od 0) na piętrze i
    vector<long long> best(K + 1, NEG);
    long long val = a[i][2 * p] + a[i][2 * p + 1];
    best[0] = 0;
    if(K == 0) return best;
    if(i == n){ best[1] = val; return best; }
    vector<long long> L = dfs(i + 1, 2 * p), R = dfs(i + 1, 2 * p + 1);
    for(int x = 0; x < K; x++){
        if(L[x] == NEG) continue;
        for(int y = 0; x + y + 1 <= K; y++){
            if(R[y] == NEG) continue;
            best[x + y + 1] = max(best[x + y + 1], val + L[x] + R[y]);
        }
    }
    return best;
}

void solve(){
    int k;
    cin >> n >> k;
    K = k / 2;
    a.assign(n + 1, {});
    for(int i = 1; i <= n; i++){
        a[i].resize(1 << i);
        for(auto &x : a[i]) cin >> x;
    }
    vector<long long> best = dfs(1, 0);
    cout << *max_element(best.begin(), best.end()) << endl; // best[0] = 0 - nic nie zdejmujemy
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
