// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Tort (tor) - V OIG, etap II

    Obserwacje:
    1. Kawałek tortu to iloczyn szerokości pasa pionowego dx_i i poziomego dy_j - szukamy
       k-tego największego iloczynu spośród (n + 1)^2 par.
    2. Wyszukiwanie binarne po wyniku V: liczymy pary z dx_i * dy_j >= V; wynikiem jest
       największe V, dla którego takich par jest co najmniej k.
    3. Liczenie par: po posortowaniu dx rosnąco próg na dy maleje - dwa wskaźniki, O(n).
       Iloczyny do 10^18 mieszczą się w long long.
    Złożoność: O(n log n + n log 10^18).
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

int n;
long long a, b, k;
vector<long long> dx, dy;

long long ile(long long V){ // liczba par z dx_i * dy_j >= V
    long long cnt = 0;
    int j = n + 1; // dy[j..n] spełniają warunek dla bieżącego dx
    for(int i = 0; i <= n; i++){
        while(j > 0 && dx[i] * dy[j - 1] >= V) j--;
        cnt += n + 1 - j;
    }
    return cnt;
}

void solve(){
    cin >> a >> b >> n >> k;
    vector<long long> x(n + 2), y(n + 2);
    x[0] = 0; x[n + 1] = a; y[0] = 0; y[n + 1] = b;
    for(int i = 1; i <= n; i++) cin >> x[i];
    for(int i = 1; i <= n; i++) cin >> y[i];
    for(int i = 0; i <= n; i++){ dx.pb(x[i + 1] - x[i]); dy.pb(y[i + 1] - y[i]); }
    sort(dx.begin(), dx.end());
    sort(dy.begin(), dy.end());
    long long lo = 1, hi = a * b; // ile(lo) >= k zawsze
    while(lo < hi){
        long long mid = lo + (hi - lo + 1) / 2;
        if(ile(mid) >= k) lo = mid;
        else hi = mid - 1;
    }
    cout << lo << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
