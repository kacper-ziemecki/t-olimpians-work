// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Dodajemy cyfry na pozycjach i dostajemy cyfry 0, 1, 2. Przechodzac od najstarszych pozycji pozbywamy sie dwojek:
//    - 0 2 0 x -> 1 0 0 (x+1), bo 2F(i) = F(i+1) + F(i-2),
//    - gdy dalej stoi cos wiekszego od zera: 0 a b -> 1 (a-1) (b-1), bo F(i) + F(i-1) = F(i+1).
// 2. Na najnizszych pozycjach korzystamy z F(0) = F(1) = 1 i 2F(1) = F(2).
// 3. Zostaja same zera i jedynki. Pary 1 1 zamieniamy na jedynke wyzej (gdy jest tam 0): raz od najnizszych pozycji, raz od najwyzszych.
// 4. Calosc to kilka przejsc, czyli czas liniowy (sprawdzone z dokladnym rachunkiem dla malych i losowych liczb).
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

const int N = 1e6 + 10;
char a[N]; // a[i] - cyfra przy F(i)

// zamienia 0 1 1 na pozycjach i+2, i+1, i na 1 0 0
void popraw(int i){
    if(a[i] && a[i + 1] && !a[i + 2]) a[i] = a[i + 1] = 0, a[i + 2] = 1;
}

void solve(){
    int n = 0;
    for(int k = 0; k < 2; k++){
        int m;
        cin >> m;
        n = max(n, m);
        for(int i = 1; i <= m; i++){
            char c;
            cin >> c;
            a[i] += c - '0';
        }
    }
    n += 2;
    for(int i = n; i > 2; i--) if(!a[i]){
        if(a[i - 1] >= 2 && !a[i - 2]) a[i]++, a[i - 1] -= 2, a[i - 3]++;
        else if(a[i - 1] && a[i - 2] && a[i - 1] + a[i - 2] > 2) a[i]++, a[i - 1]--, a[i - 2]--;
    }
    a[1] += a[0]; // F(0) = F(1)
    for(int k = 0; k < 3; k++)
        for(int i = 3; i > 0; i--) while(a[i] >= 2){
            a[i] -= 2;
            a[i + 1]++;
            if(i > 1) a[max(i - 2, 1)]++;
        }
    for(int i = 1; i < n; i++) popraw(i);
    for(int i = n - 1; i > 0; i--) popraw(i);
    while(n > 1 && !a[n]) n--;
    string s;
    for(int i = 1; i <= n; i++) s += ' ', s += '0' + a[i];
    cout << n << s << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
