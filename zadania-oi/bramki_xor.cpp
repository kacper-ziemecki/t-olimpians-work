// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Wyjscie sieci to xor pewnego podzbioru wejsc (wejscie uzyte parzysta liczbe razy sie znosi).
// 2. Dla kazdej bramki trzymamy bitset wejsc, od ktorych zalezy. To xor bitsetow jej dwoch wejsc,
//    liczony rekurencyjnie z pamietaniem.
// 3. Slow do sprawdzenia jest najwyzej 100 000. Zwiekszamy slowo o 1 i na biezaco poprawiamy wynik,
//    gdy zmienia sie wazne wejscie. Srednio zmieniaja sie tylko 2 bity.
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

int wej[3005][2];
bool gotowe[3005];
bitset<101> od[3005];       // od ktorych wejsc sieci zalezy bramka

const bitset<101> &licz(int b){
    if(!gotowe[b]){
        gotowe[b] = true;
        for(int x : wej[b]){
            if(x < 0) od[b].flip(-x);
            else od[b] ^= licz(x);
        }
    }
    return od[b];
}

void solve(){
    int n, m, wy;
    cin >> n >> m >> wy;
    for(int i = 1; i <= m; i++) cin >> wej[i][0] >> wej[i][1];
    string a, b;
    cin >> a >> b;
    auto wazne = licz(wy);

    bool stan = false;
    for(int i = 1; i <= n; i++) stan ^= wazne[i] && a[i - 1] == '1';
    int wyn = 0;
    while(a <= b){
        wyn += stan;
        if(a == b) break;
        for(int i = n; i >= 1; i--){        // a = a + 1
            stan ^= wazne[i];
            if(a[i - 1] == '0'){
                a[i - 1] = '1';
                break;
            }
            a[i - 1] = '0';
        }
    }
    cout << wyn << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
